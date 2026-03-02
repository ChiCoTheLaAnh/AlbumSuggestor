import path from "node:path";
import { readFile } from "node:fs/promises";
import { load, type Cheerio } from "cheerio";
import type { AnyNode } from "domhandler";

export const STITCH_MOCK_FILES = {
  landing: "stitch/albumpulse_landing_page/code.html",
  dashboard: "stitch/dashboard_album_recommendations/code.html",
  favorites: "stitch/favorites_albumpulse/code.html",
  history: "stitch/recommendation_history_albumpulse/code.html",
  settings: "stitch/settings_albumpulse/code.html",
  about: "stitch/about_faq_albumpulse/code.html"
} as const;

export type StitchMockKey = keyof typeof STITCH_MOCK_FILES;

const ANCHOR_TEXT_ROUTE_MAP: Record<string, string> = {
  Home: "/",
  Dashboard: "/dashboard",
  Favorites: "/favorites",
  History: "/history",
  Settings: "/settings",
  "About & FAQ": "/about",
  "View more picks": "/dashboard",
  "Privacy Policy": "/about",
  "Terms of Service": "/about",
  Discover: "/dashboard",
  Recommendations: "/dashboard",
  Library: "/dashboard",
  Playlists: "/dashboard"
};

type StitchMockPage = {
  bodyClassName: string;
  bodyHtml: string;
  inlineCss: string;
};

function normalizeAnchorText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function getAnchorLabelText(anchorHtml: Cheerio<AnyNode>): string {
  const cloned = anchorHtml.clone();
  cloned.find(".material-symbols-outlined").remove();
  return normalizeAnchorText(cloned.text());
}

function rewriteAnchorHrefs(bodyHtml: string): string {
  const $ = load(bodyHtml);

  $("a[href='#']").each((_, element) => {
    const anchor = $(element);
    const linkText = getAnchorLabelText(anchor);
    const targetHref = ANCHOR_TEXT_ROUTE_MAP[linkText];

    if (targetHref) {
      anchor.attr("href", targetHref);
    }
  });

  return $.html();
}

export async function loadStitchMockPage(key: StitchMockKey): Promise<StitchMockPage> {
  const filePath = path.join(process.cwd(), STITCH_MOCK_FILES[key]);
  const html = await readFile(filePath, "utf8");

  const bodyTagMatch = html.match(/<body([^>]*)>/i);
  const bodyContentMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);

  if (!bodyContentMatch) {
    throw new Error(`Unable to extract body markup from ${filePath}`);
  }

  const bodyAttrs = bodyTagMatch?.[1] ?? "";
  const classMatch = bodyAttrs.match(/\bclass=["']([^"']*)["']/i);
  const bodyClassName = classMatch?.[1] ?? "";

  const inlineCss = Array.from(html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi))
    .map((match) => match[1].trim())
    .filter(Boolean)
    .join("\n\n");

  const rewrittenBodyHtml = rewriteAnchorHrefs(bodyContentMatch[1].trim());

  return {
    bodyClassName,
    bodyHtml: rewrittenBodyHtml,
    inlineCss
  };
}
