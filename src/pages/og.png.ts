import type { APIRoute } from "astro";
import { generateOgImageForSite } from "@/utils/generateOgImages";

const FALLBACK_SVG = `
<svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#0f172a" />
  <text x="72" y="250" fill="#ffffff" font-size="72" font-family="sans-serif" font-weight="700">mumong's blog</text>
  <text x="72" y="330" fill="#cbd5e1" font-size="30" font-family="sans-serif">A personal space for ideas, AI agent experiments, and practical notes.</text>
</svg>`;

export const GET: APIRoute = async () => {
  try {
    const buffer = await generateOgImageForSite();
    return new Response(new Uint8Array(buffer), {
      headers: { "Content-Type": "image/png" },
    });
  } catch {
    return new Response(FALLBACK_SVG, {
      headers: { "Content-Type": "image/svg+xml" },
    });
  }
};
