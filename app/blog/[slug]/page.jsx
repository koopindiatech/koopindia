import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, query, where, getDocs, limit } from "firebase/firestore";
import { sanitizeSsrValue, getStaticSlugsForCollection } from "@/lib/ssrUtils";
import BlogDetailClient from "./BlogDetailClient";

export const revalidate = 86400;

export async function generateStaticParams() {
  return getStaticSlugsForCollection("blogs", { max: 50 });
}

const isHttpUrl = (u) => typeof u === "string" && /^https?:\/\//i.test(u);

const getBlogBySlug = cache(async (slug) => {
  if (!slug) return null;
  try {
    const docSnap = await getDoc(doc(db, "blogs", slug));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    const q = query(collection(db, "blogs"), where("slug", "==", slug));
    const qSnap = await getDocs(q);
    if (!qSnap.empty) {
      const d = qSnap.docs[0];
      return { id: d.id, ...d.data() };
    }
  } catch (error) {
    console.error("Error fetching blog for metadata/ssr:", error);
  }
  return null;
});

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams || {};

  const blog = await getBlogBySlug(slug);

  if (blog) {
    const title = blog.seo?.metaTitle || blog.title || "Blog Post";
    const description =
      blog.seo?.metaDescription ||
      blog.description ||
      "Read expert business insights, compliance guides, and industry trends on Koop India.";
    const rawImage = blog.imageUrl || blog.coverImage;
    const imageUrl = isHttpUrl(rawImage) ? rawImage : "https://www.koopindia.com/favican.png";
    const canonicalUrl = `https://www.koopindia.com/blog/${slug}`;

    return {
      title: `${title} | Koop India`,
      description,
      alternates: {
        canonical: canonicalUrl,
        types: {
          "application/rss+xml": [
            {
              url: "https://www.koopindia.com/feed.xml",
              title: "Koop India Insights RSS Feed",
            },
          ],
        },
      },
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        siteName: "Koop India",
        locale: "en_US",
        type: "article",
        publishedTime:
          blog.date ||
          (blog.createdAt?.toDate ? blog.createdAt.toDate().toISOString() : undefined),
        authors: [blog.author || "Koop India"],
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: title,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [imageUrl],
      },
    };
  }

  return {
    title: "Koop India Insights | Blog",
    description: "Expert advice, industry trends, and actionable strategies to help your business thrive.",
  };
}

async function getRelatedBlogs(currentSlug, currentCategories = []) {
  if (!currentSlug) return [];
  try {
    const q = query(collection(db, "blogs"), limit(6));
    const qSnap = await getDocs(q);
    if (qSnap.empty) return [];

    let blogs = qSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((b) => b.slug !== currentSlug && b.id !== currentSlug);

    if (currentCategories && currentCategories.length > 0) {
      blogs.sort((a, b) => {
        const aHas = (a.categories || []).some((c) => currentCategories.includes(c)) ? 1 : 0;
        const bHas = (b.categories || []).some((c) => currentCategories.includes(c)) ? 1 : 0;
        return bHas - aHas;
      });
    }

    return blogs.slice(0, 3).map((b) => ({
      id: b.id,
      slug: b.slug || b.id,
      title: b.title || b.seo?.metaTitle || "",
      description: b.description || b.seo?.metaDescription || "",
      imageUrl: b.imageUrl || b.coverImage || "",
      date: b.date || "",
      categories: Array.isArray(b.categories) ? b.categories : [],
    }));
  } catch (error) {
    console.error("Error fetching related blogs:", error);
    return [];
  }
}

export default async function BlogDetailPage({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams || {};

  const rawBlog = await getBlogBySlug(slug);
  if (!rawBlog) {
    notFound();
  }

  const serializedBlog = sanitizeSsrValue(rawBlog, 16000);

  const rawRelated = await getRelatedBlogs(slug, rawBlog?.categories || []);
  const serializedRelated = sanitizeSsrValue(rawRelated, 16000);

  return (
    <BlogDetailClient
      initialBlog={serializedBlog}
      initialRelatedBlogs={serializedRelated}
      slug={slug}
    />
  );
}
