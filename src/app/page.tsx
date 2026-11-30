import type { Metadata } from "next";
import {
  getCategoriesWithRuns,
  getLatestPublicSnapshot,
} from "@/lib/queries";
import { todayCentral } from "@/lib/discovery.mjs";
import { HomeExperience } from "@/components/home/HomeExperience";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export const revalidate = 300;
export default async function HomePage() {
  const [cats, latest] = await Promise.allSettled([
    getCategoriesWithRuns(), getLatestPublicSnapshot(),
  ]);
  return <HomeExperience categories={cats.status === "fulfilled" ? cats.value : []}
    snapshot={latest.status === "fulfilled" ? latest.value : null} today={todayCentral()} />;
}
