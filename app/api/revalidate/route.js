import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET =
  process.env.JWT_SECRET || "fallback-secret-for-development-koop-india";

const SAFE_PATH_REGEX = /^\/[a-zA-Z0-9._~/-]*$/;

async function isAuthenticatedRequest(request) {
  const cookieNames = ["admin_token", "seller_token", "buyer_token"];
  const secret = new TextEncoder().encode(JWT_SECRET);

  for (const name of cookieNames) {
    const token = request.cookies.get(name)?.value;
    if (!token) continue;
    try {
      await jwtVerify(token, secret);
      return true;
    } catch {
      // Check remaining auth cookies
    }
  }
  return false;
}

function isAllowedRevalidatePath(path) {
  if (typeof path !== "string") return false;
  const clean = path.trim();
  if (!clean || clean.length > 200) return false;
  if (clean.includes("..") || clean.includes("?") || clean.includes("#")) return false;
  if (!SAFE_PATH_REGEX.test(clean)) return false;

  if (clean === "/" || clean === "/sitemap.xml" || clean === "/feed.xml") {
    return true;
  }
  if (/^\/(buyers|sellers|blog)(\/[a-zA-Z0-9-]+)?$/i.test(clean)) {
    return true;
  }
  if (/^\/[a-zA-Z0-9-]+$/i.test(clean)) {
    return true;
  }
  return false;
}

export async function POST(request) {
  const authed = await isAuthenticatedRequest(request);
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const rawPaths = Array.isArray(body?.paths) ? body.paths : [];
    const uniquePaths = [];
    const seen = new Set();

    for (const p of rawPaths) {
      if (typeof p !== "string") continue;
      const trimmed = p.trim();
      if (!isAllowedRevalidatePath(trimmed) || seen.has(trimmed)) continue;
      seen.add(trimmed);
      uniquePaths.push(trimmed);
      if (uniquePaths.length >= 50) break;
    }

    if (uniquePaths.length === 0) {
      return NextResponse.json(
        { error: "No valid paths provided" },
        { status: 400 }
      );
    }

    for (const path of uniquePaths) {
      revalidatePath(path);
    }

    return NextResponse.json({ revalidated: true, paths: uniquePaths });
  } catch (error) {
    console.error("Revalidate route error:", error);
    return NextResponse.json(
      { error: "Failed to revalidate paths" },
      { status: 500 }
    );
  }
}
