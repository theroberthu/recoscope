import type { Metadata } from "next";
import {
  getCategoriesWithRuns,
  getLatestPublicSnapshot,
} from "@/lib/queries";
import { getWatchVideos } from "@/lib/watch-videos";
import { getAllPosts } from "@/lib/blog";
import { todayCentral } from "@/lib/discovery.mjs";
import { HomeExperience } from "@/components/home/HomeExperience";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export const revalidate = 300;
export default async function HomePage() {
  const [cats, latest, videos] = await Promise.allSettled([
    getCategoriesWithRuns(), getLatestPublicSnapshot(), getWatchVideos(),
  ]);
  return <HomeExperience categories={cats.status === "fulfilled" ? cats.value : []}
    snapshot={latest.status === "fulfilled" ? latest.value : null}
    posts={getAllPosts().slice(0, 3)}
    videos={videos.status === "fulfilled" ? videos.value.slice(0, 3) : []}
    today={todayCentral()} />;
}
