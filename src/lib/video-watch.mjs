import { benchmarkExplainers, snapshotVideo } from "./benchmark-video.mjs";
import { canonicalUrl, isoDate, PUBLISHER, ROBERT_HU } from "./seo.mjs";

export const WATCH_PAGES_UPDATED_AT = "2026-12-01";

// First successful public deployments; collection dates are separate evidence.
const releases = {
  "office-chairs-2027-01-a-under-400": ["2027-01-01T22:32:29.430Z", 33.0],
  "dog-food-2027-01-a-under-70": ["2027-01-01T16:00:15.915Z", 33.067],
  "humidifiers-2026-12-d-dreo-hm311-runtime": ["2026-12-31T14:34:58.000Z", 29.933],
  "air-purifiers-2026-12-d-coway-mighty-vs-mighty2": ["2026-12-30T15:17:27.392Z", 31.07],
  "skincare-2026-12-d-mentioned-or-picked": ["2026-12-29T13:15:22.318Z", 31.00],
  "standing-desks-2026-12-d-budget-test": ["2026-12-28T13:56:43.946Z", 32.07],
  "protein-powder-2026-12-c-four-firsts": ["2026-12-27T16:05:34.858Z", 28.33],
  "wireless-earbuds-2026-12-c-same-reach-different-models": ["2026-12-26T15:44:50.600Z", 23.9],
  "electric-shavers-2026-12-c-who-took-second": ["2026-12-25T16:42:19.355Z", 27.6],
  "robot-vacuums-2026-12-c-same-budget-different-pick": ["2026-12-24T16:04:22.762Z", 30.2],
  // First verified public deployment of the reviewed media.
  "running-shoes-2026-12-c-ghost-generations": ["2026-12-23T22:18:43.148Z", 15.1],
  "office-chairs-2026-12-c-budget-pick-switch": ["2026-12-23T14:45:55.710Z", 30.134],
  // First verified public deployment of the reviewed media.
  "dog-food-2026-12-c-price-cap-switch": ["2026-12-22T14:36:36.840Z", 29.3],
  // First verified public media deployment of the new explainer.
  "space-heaters-2026-12-c-model-noise-claims": ["2026-12-21T16:49:07.571Z", 29.5],
  // First verified public deployment of the reviewed media.
  "humidifiers-2026-12-c-runtime-claims": ["2026-12-20T16:46:53.634Z", 30.267],
  // First verified public deployment of the reviewed media.
  "air-purifiers-2026-12-c-coverage-claims": ["2026-12-20T02:16:19.890Z", 31.734],
  // First verified public deployment of the reviewed media.
  "skincare-2026-12-c-upfront-basket-price": ["2026-12-19T14:39:04.902Z", 27.1],
  // First verified public deployment of the reviewed media.
  "standing-desks-2026-12-c-what-price-includes": ["2026-12-18T23:06:23.394Z", 27.834],
  // First verified public deployment of the reviewed media.
  "protein-powder-2026-12-b-package-details": ["2026-12-18T13:33:29.950Z", 24.6],
  // First verified public deployment of the reviewed media.
  "wireless-earbuds-2026-12-b-three-first-choices": ["2026-12-17T22:17:59.333Z", 24.967],
  // First verified public deployment of the reviewed media.
  "electric-shavers-2026-12-b-same-brand-different-model": ["2026-12-16T22:24:34.004Z", 26.234],
  // First verified public deployment of the reviewed media.
  "robot-vacuums-2026-12-b-what-changed-under-500": ["2026-12-16T14:31:06.676Z", 30.3],
  // First verified public deployment of the reviewed media.
  "running-shoes-2026-12-b-same-mentions-different-picks": ["2026-12-15T14:50:26.844Z", 43.967],
  // First verified public deployment of the reviewed media.
  "office-chairs-2026-12-b-steelcase-vs-budget": ["2026-12-14T22:59:23.239Z", 40.767],
  // First verified public deployment of the reviewed media.
  "dog-food-2026-12-b-first-until-budget": ["2026-12-14T13:10:41.202Z", 41.834],
  // First verified public deployment of the reviewed media.
  "space-heaters-2026-12-b-four-first-choices": ["2026-12-13T22:46:46.378Z", 41.267],
  // First verified public deployment of the reviewed media.
  "humidifiers-2026-12-b-same-brand-different-model": ["2026-12-13T15:49:05.366Z", 38.634],
  // First verified public deployment of the reviewed media.
  "air-purifiers-2026-12-b-same-model-different-room-sizes": ["2026-12-12T14:31:05.300Z", 35.934],
  // Verified first public deployment of the reviewed media.
  "skincare-2026-12-b-what-the-price-includes": ["2026-12-11T16:00:29.855Z", 37.8],
  // Verified first public deployment of the reviewed media.
  "standing-desks-2026-12-b-what-the-price-includes": ["2026-12-10T19:22:11.768Z", 35],
  // Verified first public deployment of the reviewed media.
  "protein-powder-2026-12-a-four-first-places": ["2026-12-09T18:20:16.638Z", 30.3],
  // Verified first public deployment of the reviewed media.
  "wireless-earbuds-2026-12-a-brand-rank-budget-split": ["2026-12-08T13:10:53.473Z", 27.067],
  // Verified first public deployment of the reviewed media.
  "electric-shavers-2026-12-a-brand-rank-budget-split": ["2026-12-07T15:12:54.728Z", 29.834],
  // Verified first public deployment of the reviewed media.
  "robot-vacuums-2026-12-a-same-visibility-different-first-choice": ["2026-12-06T15:30:32.869Z", 30.9],
  // Verified first public deployment of the reviewed media.
  "running-shoes-2026-12-a-what-changed-under-150": ["2026-12-05T18:35:47.050Z", 32.567],
  // Verified first public deployment of the reviewed media.
  "office-chairs-2026-12-a-what-changed-under-400": ["2026-12-04T21:30:18.661Z", 38.7],
  // Verified first public deployment of the reviewed media.
  "dog-food-2026-12-a-first-choice-bag-size": ["2026-12-04T14:22:41.543Z", 34],
  // Verified first public deployment of the reviewed media.
  "space-heaters-2026-12-a-three-firsts-to-one": ["2026-12-03T14:13:29.563Z", 28.834],
  // Verified first public deployment of the reviewed media.
  "humidifiers-2026-12-a-levoit-tied-carepod": ["2026-12-03T00:26:45.621Z", 31.067],
  // Verified first public deployment of the reviewed media.
  "air-purifiers-2026-12-a-blueair-moved-up": ["2026-12-02T15:46:04.699Z", 32.8],
  // Verified first public deployment of the reviewed media.
  "skincare-2026-12-a-price-the-starter-routine": ["2026-12-01T22:11:08.159Z", 36.2],
  // Verified first public deployment of the reviewed media.
  "standing-desks-2026-12-a-the-price-detail": ["2026-12-01T19:16:50.688Z", 35.967],
  // Verified first public deployment of the reviewed media.
  "protein-powder-2026-11-d-what-tipped-the-pick": ["2026-11-30T13:28:29.488Z", 39.1],
  // Verified first public deployment of the reviewed media.
  "wireless-earbuds-2026-11-d-price-ceiling": ["2026-11-29T22:54:36.365Z", 40.7],
  // First public deployment of the reviewed media, verified in Vercel.
  "electric-shavers-2026-11-b-braun-four-first-places": ["2026-11-29T14:48:26.671Z", 38.567],
  // First public deployment of the approved media, using its verified READY timestamp.
  "robot-vacuums-2026-11-d-one-brand-four-models": ["2026-11-28T20:51:40.092Z", 47.434],
  // First public deployment of the approved media, using its verified READY timestamp.
  "running-shoes-2026-11-d-what-changes-under-150": ["2026-11-28T15:06:37.821Z", 46.267],
  // First public deployment of the approved media, using its verified READY timestamp.
  "office-chairs-2026-11-d-what-changes-at-400": ["2026-11-28T02:33:58.059Z", 49.134],
  // First public deployment of the approved media, using its verified READY timestamp.
  "dog-food-2026-11-d-check-the-cited-sources": ["2026-11-27T22:34:16.783Z", 46.6],
  // First verified production deployment of the reviewed media.
  "space-heaters-2026-11-b-dreos-visibility-vornados-first-places": ["2026-11-27T16:14:03.371Z", 52.867],
  // First verified production deployment of the reviewed media.
  "humidifiers-2026-11-c-rankings-and-open-picks": ["2026-11-26T00:17:48.293Z", 49.334],
  // First successful public media deployment, verified with Vercel.
  "air-purifiers-2026-11-c-four-third-places": ["2026-11-25T15:26:02.709Z", 46.034],
  // First successful public deployment of reviewed static media; verified READY timestamp.
  "skincare-2026-11-c-check-the-basket": ["2026-11-24T19:17:41.318Z", 54.6],
  // First successful public deployment of reviewed static media; verified READY timestamp.
  "standing-desks-2026-11-c-read-past-first-place": ["2026-11-24T14:28:23.358Z", 53.1],
  // First successful public deployment of reviewed static media; verified READY timestamp.
  "protein-powder-2026-11-c-same-split-different-assistants": ["2026-11-23T20:59:39.404Z", 49.3],
  // First successful public deployment of the reviewed static media; verified READY timestamp.
  "wireless-earbuds-2026-11-c-three-brands-tied": ["2026-11-23T13:59:02.570Z", 52.334],
  // First successful public deployment of the reviewed static media; verified READY timestamp.
  "electric-shavers-2026-11-a-every-answer-not-every-first-choice": ["2026-11-22T20:50:43.875Z", 51.167],
  // First successful public deployment of the reviewed static media; verified READY timestamp.
  "robot-vacuums-2026-11-c-four-discovery-picks": ["2026-11-22T15:13:59.654Z", 57.967],
  // First public media deployment, verified from Vercel’s READY timestamp.
  "running-shoes-2026-11-c-every-answer-four-second-places": ["2026-11-21T22:17:09.470Z", 50.3],
  // First public media deployment, verified from Vercel's READY timestamp.
  "office-chairs-2026-11-c-one-first-choice-two-thirds": ["2026-11-21T15:19:59.133Z", 55.6],
  // Calendar publication date; no exact first-deployment time is asserted.
  "dog-food-2026-11-c-most-mentioned-never-first": ["2026-11-20", 59.4],
  // Calendar publication date; collection and first deployment are distinct.
  "humidifiers-2026-11-b-12-mentions-first-twice": ["2026-11-20", 56.1],
  "air-purifiers-2026-11-b-every-answer-different-winner": ["2026-11-19T17:00:58-06:00", 52.7],
  // First public upload of this approved MP4; collection date remains separate.
  "skincare-2026-11-b-per-product-or-total": ["2026-11-18T18:08:17-06:00", 52.7],
  "standing-desks-2026-11-b-tied-on-mentions": ["2026-11-18", 49.5],
  // Calendar publication date; no exact first-deployment time is asserted.
  "protein-powder-2026-11-b-split-first-choice": ["2026-11-17", 53.8],
  "wireless-earbuds-2026-11-b-four-first-choices": ["2026-11-17T13:29:01+00:00", 50],
  "robot-vacuums-2026-11-b-ranking-versus-discovery": ["2026-11-16T23:31:24+00:00", 50],
  "running-shoes-2026-11-b-mentions-versus-first": ["2026-11-16T15:03:55+00:00", 51.2],
  "space-heaters-2026-11-a-three-first-choices": ["2026-11-15T22:18:30+00:00", 49.3],
  "office-chairs-2026-11-b-different-leader-split-first": ["2026-11-15T14:57:11+00:00", 44.3],
  "dog-food-2026-11-b-same-top-three-ten-days": ["2026-11-14T14:48:40+00:00", 48.3],
  "humidifiers-2026-11-a-mentioned-every-time": ["2026-11-13T16:29:24+00:00", 43.5],
  "air-purifiers-2026-11-a-split-first-choice": ["2026-11-12T15:52:49+00:00", 47],
  "skincare-2026-11-a-check-the-total": ["2026-11-11T16:10:05+00:00", 50],
  "standing-desks-2026-11-a-tied-mentions-one-first": ["2026-11-10T21:32:10+00:00", 45],
  // First public upload of the approved MP4; the collection date is separate.
  "protein-powder-2026-11-a-read-the-context": ["2026-11-09T15:31:08-06:00", 54.5],
  "protein-powder-2026-10-b-most-mentioned": ["2026-10-28T17:20:00-05:00", 55],
  "standing-desks-2026-10-b-visibility-and-rank": ["2026-10-29T08:01:00-05:00", 56],
  "skincare-2026-10-c-split-decision": ["2026-10-30T08:33:00-05:00", 49.5],
  "air-purifiers-2026-10-c-every-answer": ["2026-10-31T12:17:00-05:00", 50],
  "sunscreen-2026-11-a-first-choice-budget": ["2026-11-01T08:42:00-06:00", 53],
  "espresso-machines-2026-11-a-complete-gift": ["2026-11-02T17:49:00-06:00", 56],
  "dog-food-2026-11-a-budget-shortlist": ["2026-11-04T18:16:00-06:00", 52.6],
  "office-chairs-2026-11-a-mentions-first-choice": ["2026-11-05T17:57:00-06:00", 49.6],
  "running-shoes-2026-11-a-every-answer-half-firsts": ["2026-11-06T17:52:00-06:00", 48.567],
  "robot-vacuums-2026-11-a-same-brands-different-models": ["2026-11-07T13:55:00-06:00", 59],
  "wireless-earbuds-2026-11-a-top-three-never-first": ["2026-11-08T08:26:00-06:00", 47.4],
};

export function watchPath(video) {
  return `/videos/${encodeURIComponent(video.id)}`;
}
export function categoryLabel(video) {
  return video.category.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ");
}
export function publicWatchVideos(runs) {
  return benchmarkExplainers.filter((video) => releases[video.id] && runs.some((run) =>
    snapshotVideo(run.category_slug, {
      id: run.id, period_label: run.period_label, run_date: run.run_date,
    }, video),
  )).sort((a, b) => b.collected.localeCompare(a.collected) || b.runId - a.runId);
}
export function videoSchema(video) {
  const release = releases[video.id];
  if (!release || !snapshotVideo(video.category, {
    id: video.runId, period_label: video.period, run_date: video.collected,
  }, video)) throw new Error("Video is not approved for a watch page");
  const url = canonicalUrl(watchPath(video));
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${url}#video`,
    name: `${categoryLabel(video)}: ${video.title}`,
    description: video.summary.join(" "),
    thumbnailUrl: [canonicalUrl(video.poster)],
    uploadDate: isoDate(release[0]),
    duration: `PT${release[1]}S`,
    contentUrl: canonicalUrl(video.src),
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    publisher: PUBLISHER,
    creator: ROBERT_HU,
    inLanguage: "en",
    transcript: video.transcript.filter((line) => !line.visual).map((line) => line.text).join("\n\n"),
  };
}
