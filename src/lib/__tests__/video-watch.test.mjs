import test from "node:test";
import assert from "node:assert/strict";
import { benchmarkExplainers } from "../benchmark-video.mjs";
import { publicWatchVideos, watchPath, videoSchema } from "../video-watch.mjs";
import { canonicalUrl } from "../seo.mjs";
const runs = benchmarkExplainers.map((video) => ({ id: video.runId, category_slug: video.category, period_label: video.period, run_date: video.collected }));

test("same-day releases put the newest published snapshot first", () => {
  const sameDay = publicWatchVideos(runs).filter((video) => video.collected === "2026-11-15");
  assert.deepEqual(sameDay.map((video) => video.runId), [184, 183]);
  assert.deepEqual(publicWatchVideos(runs).filter((video) => video.collected === "2026-11-16").map((video) => video.runId), [186, 185]);
});

test("watch listing requires exact published evidence and never substitutes another snapshot", () => {
  assert.equal(publicWatchVideos(runs).length, 88);
  assert.deepEqual(publicWatchVideos(runs).slice(0, 40).map((video) => video.runId), [253, 252, 251, 250, 249, 248, 247, 246, 245, 244, 243, 242, 241, 240, 239, 238, 237, 236, 235, 234, 233, 232, 231, 230, 229, 228, 227, 226, 225, 224, 223, 222, 221, 220, 219, 218, 217, 216, 215, 214]);
  assert.equal(publicWatchVideos([]).length, 0);
  for (const change of [{ id: -1 }, { category_slug: "private-category" }, { period_label: "2099-12-A" }, { run_date: "2025-01-01" }]) {
    assert.equal(publicWatchVideos(runs.map((run) => ({ ...run, ...change }))).length, 0);
  }
});
test("watch metadata identifies the actual media, publication date and stable unique page", () => {
  const paths = new Set();
  const publishedVideos = publicWatchVideos(runs);
  for (const video of publishedVideos) {
    const data = videoSchema(video);
    paths.add(watchPath(video));
    assert.equal(data.contentUrl, canonicalUrl(video.src));
    assert.deepEqual(data.thumbnailUrl, [canonicalUrl(video.poster)]);
    assert.equal(data.mainEntityOfPage["@id"], canonicalUrl(watchPath(video)));
    assert.ok(!data.url.includes("#"));
    assert.match(data.duration, /^PT\d+(\.\d+)?S$/);
    assert.ok(Number.isFinite(Date.parse(data.uploadDate)));
    assert.ok(data.transcript.length > 100);
    assert.throws(() => videoSchema({ ...video, approved: false }));
    assert.throws(() => videoSchema({ ...video, id: "unreleased-video" }));
  }
  assert.equal(paths.size, publishedVideos.length);
  const protein = videoSchema(benchmarkExplainers[0]);
  assert.equal(protein.uploadDate, "2026-10-28T22:20:00.000Z");
});
