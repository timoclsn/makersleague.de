import { fetchWithToken } from "lib/easyverein";
import sharp from "sharp";

// easyVerein stores profile pictures at 300x300 px PNG (~120 KB). Converting
// them here once per CDN cache entry replaces Vercel Image Optimization, whose
// cache reads (one per image view) count against the team's monthly quota.
// The settings match what next/image produced (WebP, quality 100), so the
// pixels stay the same.
const MAX_WIDTH = 640;
const QUALITY = 100;

// Profile picture URLs change when a member uploads a new picture, so a long
// cache is safe. 31 days matches the old images.minimumCacheTTL.
const CACHE_SECONDS = 2678400;
const STALE_SECONDS = 86400;

const parseUrl = (value: string | null) => {
  if (!value) return null;
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

// Only profile pictures; the token must never reach other easyVerein URLs like the API
const isProfilePictureUrl = (url: URL) =>
  url.protocol === "https:" &&
  url.hostname === "easyverein.com" &&
  url.pathname.startsWith("/app/image/");

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = parseUrl(searchParams.get("url"));

  // Extra parameters would only bypass the CDN cache and rerun the conversion
  if (!url || !isProfilePictureUrl(url) || searchParams.size !== 1) {
    return new Response(null, {
      status: 400,
    });
  }

  let response: Response;
  try {
    response = await fetchWithToken(url, { redirect: "manual" });
  } catch (error) {
    console.error("Failed to fetch easyVerein image:", error);
    return new Response(null, {
      status: 502,
    });
  }

  const contentType = response.headers.get("Content-Type");

  if (!response.ok || !contentType?.startsWith("image/")) {
    return new Response(null, {
      status: 502,
    });
  }

  let webp: Buffer;
  try {
    webp = await sharp(Buffer.from(await response.arrayBuffer()))
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toBuffer();
  } catch (error) {
    console.error("Failed to convert easyVerein image:", error);
    return new Response(null, {
      status: 502,
    });
  }

  return new Response(new Uint8Array(webp), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": `public, max-age=${CACHE_SECONDS}, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=${STALE_SECONDS}`,
    },
  });
}
