import test from "node:test";
import assert from "node:assert/strict";
import { benchmarkExplainers, runningShoesNovemberCExplainer as video } from "../benchmark-video.mjs";
import { articleSocialImage, AUDIT_GUIDE_SLUG, AI_SEARCH_OPTIMIZATION_SLUG, hasArticleSocialCard, DEFAULT_SOCIAL_CARD, publicSocialCard, SOCIAL_CARD_SAFE_WIDTH, socialImage } from "../social-image.mjs";

const run = { id: 195, category_slug: "running-shoes", period_label: "2026-11-C", run_date: "2026-11-21" };

test("social image URLs are versioned, landscape and bound to an exact run", () => {
  const image = socialImage("benchmark", 195);
  const url = new URL(image.url);
  assert.equal(url.origin, "https://www.getrecoscope.com");
  assert.equal(url.searchParams.get("id"), "195");
  assert.equal(url.searchParams.get("v"), "matte-centered-20261210");
  assert.equal(image.width, 1200);
  assert.equal(image.height, 627);
  assert.ok(SOCIAL_CARD_SAFE_WIDTH <= image.height - 32, "keep 16px on both sides of a square crop");
});

test("the audit guide has a dedicated share image without accepting arbitrary article copy", () => {
  const image = articleSocialImage(AUDIT_GUIDE_SLUG);
  const url = new URL(image.url);
  assert.equal(url.searchParams.get("type"), "article");
  assert.equal(url.searchParams.get("id"), AUDIT_GUIDE_SLUG);
  assert.match(image.alt, /AI visibility audit for ecommerce brands/);
  assert.equal(publicSocialCard("article", AUDIT_GUIDE_SLUG, [], []).title.replace("\n", " "), "AI visibility audit for ecommerce brands");
  assert.equal(publicSocialCard("article", "unrecognized-article", [], []), null);
  assert.deepEqual(articleSocialImage("unrecognized-article"), socialImage());
});

test("the ecommerce optimization article has its own dedicated share image", () => {
  const image = articleSocialImage(AI_SEARCH_OPTIMIZATION_SLUG);
  const url = new URL(image.url);
  assert.equal(url.searchParams.get("type"), "article");
  assert.equal(url.searchParams.get("id"), AI_SEARCH_OPTIMIZATION_SLUG);
  assert.match(image.alt, /AI search optimization for ecommerce brands/);
  assert.equal(publicSocialCard("article", AI_SEARCH_OPTIMIZATION_SLUG, [], []).title.replace("\n", " "), "AI search optimization for ecommerce brands");
  assert.equal(hasArticleSocialCard(AUDIT_GUIDE_SLUG), true);
  assert.equal(hasArticleSocialCard(AI_SEARCH_OPTIMIZATION_SLUG), true);
  assert.equal(hasArticleSocialCard("__proto__"), false);
  assert.equal(publicSocialCard("article", "__proto__", [], []), null);
});

test("the FlexiSpot vs UPLIFT comparison has a dedicated share card", () => {
  const slug = "flexispot-vs-uplift-ai-recommendations";
  const image = articleSocialImage(slug);
  assert.equal(new URL(image.url).searchParams.get("id"), slug);
  assert.equal(new URL(image.url).searchParams.get("type"), "article");
  assert.match(image.alt, /FlexiSpot vs. UPLIFT/);
  assert.equal(hasArticleSocialCard(slug), true);
  assert.equal(publicSocialCard("article", slug, [], []).subtitle,
    "24/24 FlexiSpot mentions. 8/8 UPLIFT first places.");
});

test("the Branch spotlight uses its own article share card", () => {
  const slug = "branch-furniture-ai-recommendations";
  const image = articleSocialImage(slug);
  assert.equal(new URL(image.url).searchParams.get("id"), slug);
  assert.equal(new URL(image.url).searchParams.get("type"), "article");
  assert.match(image.alt, /Branch Furniture/);
  assert.equal(hasArticleSocialCard(slug), true);
  assert.equal(publicSocialCard("article", slug, [], []).subtitle,
    "8/8 under-$400 chair answers. Desk mentions rose from 4/12 to 8/12.");
});

test("unpublished or mismatched evidence cannot produce a video share card", () => {
  assert.equal(publicSocialCard("site", null, [], []), DEFAULT_SOCIAL_CARD);
  assert.equal(publicSocialCard("video", video.id, [], benchmarkExplainers), null);
  assert.equal(publicSocialCard("video", "not-a-video", [run], benchmarkExplainers), null);
  for (const change of [{ category_slug: "office-chairs" }, { period_label: "2026-11-B" }, { run_date: "2026-11-16" }]) {
    assert.equal(publicSocialCard("video", video.id, [{ ...run, ...change }], benchmarkExplainers), null);
  }
  const card = publicSocialCard("video", video.id, [run], benchmarkExplainers);
  assert.equal(card.title, "Every answer. Four second places.");
  assert.equal(card.kicker, "Running Shoes · November 21, 2026");
  assert.equal(card.video, true);
});

test("historical reports keep their own date and title; no newer video substitution", () => {
  const prior = { id: 185, category_slug: "running-shoes", period_label: "2026-11-B", run_date: "2026-11-16" };
  const card = publicSocialCard("benchmark", "185", [run, prior], benchmarkExplainers);
  assert.equal(card.kicker, "Running Shoes · November 16, 2026");
  assert.notEqual(card.title, video.title);
  assert.equal(card.video, false);
  assert.equal(publicSocialCard("benchmark", "195", [prior], benchmarkExplainers), null);
  assert.equal(publicSocialCard("arbitrary-title", "195", [run], benchmarkExplainers), null);
});
