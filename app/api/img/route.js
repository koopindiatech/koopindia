import { NextResponse } from "next/server";

// Only allow trusted image origins so the legacy redirect endpoint cannot become an open redirect
const ALLOWED_IMAGE_HOSTS = [
  "firebasestorage.googleapis.com",
  "storage.googleapis.com",
  "images.unsplash.com",
  "koopindia.com",
  "www.koopindia.com",
];

function isAllowedImageUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return (
      ALLOWED_IMAGE_HOSTS.includes(host) ||
      host.endsWith(".firebasestorage.app") ||
      host.endsWith(".koopindia.com")
    );
  } catch {
    return false;
  }
}

// Legacy /api/img proxy handler: redirect permanently (0-byte Compute response) to direct CDN URL
// so previously indexed URLs never consume Vercel Fast Origin Transfer or Sharp Compute CPU.
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");

  if (!url || !isAllowedImageUrl(url)) {
    return new NextResponse("Invalid or disallowed image URL", { status: 400 });
  }

  return NextResponse.redirect(url, {
    status: 308,
    headers: {
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "CDN-Cache-Control": "public, s-maxage=31536000, immutable",
      "Vercel-CDN-Cache-Control": "public, s-maxage=31536000, immutable",
    },
  });
}
