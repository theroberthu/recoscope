import { canonicalUrl, isoDate } from "./seo.mjs";
import { snapshotVideo } from "./benchmark-video.mjs";

export const SOCIAL_IMAGE_VERSION = "matte-centered-20261210";
export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 627 };
// Keep all meaningful content inside even the central 1:1 crop.
export const SOCIAL_CARD_SAFE_WIDTH = 590;
export const AUDIT_GUIDE_SLUG = "ai-visibility-audit-for-ecommerce-brands";
export const AI_SEARCH_OPTIMIZATION_SLUG = "ai-search-optimization-for-ecommerce";
export const DEFAULT_SOCIAL_CARD = {
  kicker: "AI visibility research for commerce teams",
  title: "Is AI recommending your competitors?",
  subtitle: "Compare brand mentions and recorded first choices across four AI assistants.",
  context: "ChatGPT · Claude · Gemini · Perplexity",
  video: false,
};

const AUDIT_GUIDE_CARD = {
  kicker: "A practical guide for ecommerce teams",
  title: "AI visibility audit\nfor ecommerce brands",
  subtitle: "See where AI mentions your brand, who it ranks first, and what to check on your listings.",
  context: "Checklist · Real benchmark example",
  video: false,
};

const AI_SEARCH_OPTIMIZATION_CARD = {
  kicker: "A practical guide for ecommerce teams",
  title: "AI search optimization\nfor ecommerce brands",
  subtitle: "Three product data checks drawn from real AI shopping benchmarks.",
  context: "Models · Configurations · Pricing",
  video: false,
};

const FLEXISPOT_UPLIFT_CARD = {
  kicker: "Standing desk benchmark · December 2026",
  title: "FlexiSpot vs. UPLIFT",
  subtitle: "24/24 FlexiSpot mentions. 8/8 UPLIFT first places.",
  context: "Two snapshots · Four AI assistants",
  video: false,
};

const BRANCH_SPOTLIGHT_CARD = {
  kicker: "Challenger Brand Spotlight · December 2026",
  title: "Branch Furniture",
  subtitle: "8/8 under-$400 chair answers. Desk mentions rose from 4/12 to 8/12.",
  context: "Office chairs · Standing desks",
  video: false,
};

const ARTICLE_SOCIAL_CARDS = new Map([
  [AUDIT_GUIDE_SLUG, AUDIT_GUIDE_CARD],
  [AI_SEARCH_OPTIMIZATION_SLUG, AI_SEARCH_OPTIMIZATION_CARD],
  ["branch-furniture-ai-recommendations", BRANCH_SPOTLIGHT_CARD],
  ["flexispot-vs-uplift-ai-recommendations", FLEXISPOT_UPLIFT_CARD],
]);

export function hasArticleSocialCard(slug) {
  return ARTICLE_SOCIAL_CARDS.has(slug);
}

export function socialImage(type = "site", id) {
  const query = new URLSearchParams({ v: SOCIAL_IMAGE_VERSION, type });
  if (id !== undefined) query.set("id", String(id));
  const articleCard = type === "article" ? ARTICLE_SOCIAL_CARDS.get(id) : undefined;
  return {
    url: canonicalUrl(`/api/og?${query}`),
    ...SOCIAL_IMAGE_SIZE,
    type: "image/png",
    alt: articleCard
      ? `RecoScope — ${articleCard.title.replace("\n", " ")}`
      : "RecoScope — brand mentions and recorded AI rankings",
  };
}

export function articleSocialImage(slug) {
  return hasArticleSocialCard(slug) ? socialImage("article", slug) : socialImage();
}

// Call only with the existing published/public run query. Never render arbitrary
// query-string copy, or let a private video registry entry become a public card.
export function publicSocialCard(type, id, publicRuns, videos) {
  if (type === "site") return DEFAULT_SOCIAL_CARD;
  if (type === "article") return ARTICLE_SOCIAL_CARDS.get(id) ?? null;
  if (!["benchmark", "video"].includes(type)) return null;
  const video = type === "video" ? videos.find((item) => item.id === id) : null;
  const run = publicRuns.find((item) => Number(item.id) === Number(video?.runId ?? id));
  if (!run || (type === "video" && !video)) return null;
  const approved = snapshotVideo(run.category_slug, run, video ?? undefined);
  if (type === "video" && !approved) return null;
  const category = run.category_slug.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ");
  const day = isoDate(run.run_date)?.slice(0, 10);
  if (!day) return null;
  const date = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
  return {
    kicker: `${category} · ${date}`,
    title: approved?.title ?? `${category}: AI mentions and rankings.`,
    subtitle: "Explore the captured answers, shopper prompts and recorded rankings.",
    context: "Captured answers, not product-quality ratings.",
    video: type === "video",
  };
}
