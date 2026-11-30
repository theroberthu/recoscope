import type { getCategoriesWithRuns, getLatestPublicSnapshot } from "@/lib/queries";
import { homeFeatureEvidence } from "@/lib/home-feature-evidence.mjs";
import { formatSnapshotDate } from "@/lib/discovery.mjs";
import { homeBrandLeaders } from "@/lib/home-brand-leaders.mjs";
import { snapshotVideo } from "@/lib/benchmark-video.mjs";
import { watchPath } from "@/lib/video-watch.mjs";
import marks from "@/lib/home-brand-marks.json";
import { TrackedLink } from "@/components/TrackedLink";
import { OrganizationSchema } from "@/components/seo/JsonLd";
import { AuditDeliverables } from "@/components/AuditJourney";
import { BrandScroller } from "./BrandScroller";
import { IntroTrailer } from "./IntroTrailer";
import { CategoryPoll } from "./CategoryPoll";
import "./editorial-home.css";

type Snapshot = NonNullable<Awaited<ReturnType<typeof getLatestPublicSnapshot>>>;
type Props = {
  categories: Awaited<ReturnType<typeof getCategoriesWithRuns>>;
  snapshot: Snapshot | null;
  today: string;
};

function Feature({ snapshot }: { snapshot: Snapshot }) {
  const video = snapshotVideo(snapshot.category.slug, snapshot.run);
  const href = `/tracker/${snapshot.category.slug}?period=${encodeURIComponent(snapshot.run.period_label)}`;
  const { brands, rankedComparisons } = homeFeatureEvidence(snapshot);
  const seconds = video?.duration.match(/^\d+/)?.[0];
  return (
    <>
      <div className="home-proof-meta">
        <span>Public benchmark · {snapshot.category.name}</span>
        <time dateTime={snapshot.run.run_date}>{formatSnapshotDate(snapshot.run.run_date)}</time>
      </div>
      <h2 id="feature-title">{video?.title ?? snapshot.finding}</h2>
      {brands.length > 0 && (
        <table className="home-proof-table" aria-labelledby="feature-title" aria-describedby="home-proof-note">
          <thead>
            <tr><th scope="col">Brand</th><th scope="col">Mentioned</th><th scope="col">Ranked first</th></tr>
          </thead>
          <tbody>
            {brands.map(brand => {
              const mark = (marks as Record<string, { src: string; dark?: boolean }>)[brand.name];
              return (
                <tr key={brand.name}>
                  <th scope="row">
                    <span className="home-proof-brand">
                      {mark && <span className={mark.dark ? "home-proof-logo home-proof-logo-dark" : "home-proof-logo"}><img src={mark.src} alt="" width={56} height={28} /></span>}
                      {brand.name}
                    </span>
                  </th>
                  <td><strong>{brand.mentionCount}</strong><span>/{snapshot.coverage.eligible}</span></td>
                  <td className={brand.firstPlaces ? "home-proof-first" : undefined}>
                    {brand.firstPlaces === null
                      ? <><span aria-hidden="true">—</span><span className="sr-only">No recorded rank</span></>
                      : <><strong>{brand.firstPlaces}</strong><span>/{rankedComparisons}</span></>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <p id="home-proof-note" className="home-proof-note">
        {rankedComparisons > 0
          ? "Mentions count all usable answers. First places count only ranked comparisons."
          : `${snapshot.coverage.eligible} usable answers. No overall first places were recorded.`}
      </p>
      <div className="home-proof-actions">
        <TrackedLink href={href} event="benchmark_category_open" source="homepage-featured-brief" element="home_feature_report" className="home-text-link">
          Read this benchmark <span aria-hidden="true">→</span>
        </TrackedLink>
        {video && (
          <TrackedLink href={watchPath(video)} event="benchmark_category_open" source="homepage-featured-brief" element="home_feature_video" className="home-watch-link">
            <span aria-hidden="true">▶</span> Watch the {seconds ? `${seconds}-second ` : ""}brief
          </TrackedLink>
        )}
      </div>
    </>
  );
}

export function EditorialHome({ categories, snapshot, today }: Props) {
  const recent = categories.filter(category => category.slug !== snapshot?.category.slug)
    .sort((a, b) => b.latest_run_date.localeCompare(a.latest_run_date) || Number(b.latest_run_id) - Number(a.latest_run_id))
    .slice(0, 3);
  const leaders = homeBrandLeaders(categories);

  return (
    <div className="research-home">
      <OrganizationSchema />
      <div className="editorial-shell">
        <div className="home-opening">
          <section data-journey-section="hero" className="home-offer" aria-labelledby="journey-heading">
            <p className="editorial-kicker">For consumer brands and ecommerce teams</p>
            <h1 id="journey-heading">Does AI recommend your brand?</h1>
            <p className="home-offer-deck">Find out where you appear in AI shopping answers, who gets picked first, and what to check on your product pages.</p>
            <div className="home-offer-actions">
              <TrackedLink href="/audit?source=homepage" event="audit_cta_click" source="homepage" element="home_hero_audit" className="button-primary">
                Get my free brand audit <span aria-hidden="true">↗</span>
              </TrackedLink>
              <TrackedLink href="#example" event="benchmark_browse_click" source="homepage-example" element="home_example_anchor" className="home-text-link">
                See an example <span className="home-example-arrow" aria-hidden="true"><span>→</span><span>↓</span></span>
              </TrackedLink>
            </div>
            <p className="home-offer-timing">Emailed within 48 hours · No call required</p>
            <p className="home-offer-assistants">ChatGPT · Claude · Gemini · Perplexity</p>
          </section>
          <section data-journey-section="example" className="home-proof" id="example" aria-labelledby="feature-title">
            {snapshot ? <Feature snapshot={snapshot} /> : (
              <>
                <p className="home-proof-meta">Public benchmark</p>
                <h2 id="feature-title">See a sample brand audit.</h2>
                <p className="home-proof-note">Read the shopper questions, rankings, and original AI answers in an example report.</p>
                <TrackedLink href="/demo" event="benchmark_browse_click" source="homepage-example" element="home_explained_report" className="home-text-link">Read the example report <span aria-hidden="true">→</span></TrackedLink>
              </>
            )}
          </section>
        </div>

        <section id="how-it-works" className="home-audit" aria-labelledby="home-audit-title">
          <div className="home-audit-intro" data-journey-section="process">
            <h2 id="home-audit-title">What you get in a free audit</h2>
            <p>Share your brand, category, and email. You’ll get a report on your brand and its competitors, with the original answers attached.</p>
            <div data-journey-section="final_audit">
              <TrackedLink href="/audit?source=homepage" event="audit_cta_click" source="homepage" element="home_final_audit" className="button-primary">Get my free brand audit <span aria-hidden="true">↗</span></TrackedLink>
              <TrackedLink href="/demo" event="benchmark_browse_click" source="homepage-example" element="home_explained_report" className="home-text-link">Open an example audit <span aria-hidden="true">→</span></TrackedLink>
            </div>
          </div>
          <div data-journey-section="deliverables"><AuditDeliverables /></div>
        </section>

        <section className="home-intro" id="what-is-recoscope" aria-labelledby="home-intro-title">
          <div className="home-intro-heading">
            <h2 id="home-intro-title">What is RecoScope?</h2>
            <p>RecoScope asks four AI assistants the same shopping questions and publishes their answers. See where your brand shows up, who gets ranked first, and the answers behind each finding.</p>
          </div>
          <IntroTrailer />
        </section>

        <section className="home-research" id="categories" data-journey-section="categories" aria-labelledby="home-research-title">
          <div className="home-research-heading">
            <h2 id="home-research-title">Browse public benchmarks</h2>
            <TrackedLink href="/tracker" event="benchmark_browse_click" source="homepage" element="home_all_categories" className="home-text-link">Find your category <span aria-hidden="true">→</span></TrackedLink>
          </div>
          {recent.length > 0 && (
            <ul className="home-recent">
              {recent.map(category => (
                <li key={category.slug}>
                  <TrackedLink href={`/tracker/${category.slug}?period=${encodeURIComponent(category.latest_period_label)}`} event="benchmark_category_open" source="homepage" className="home-recent-link">
                    <strong>{category.name}</strong>
                    <time dateTime={category.latest_run_date}>{formatSnapshotDate(category.latest_run_date)}</time>
                    <span aria-hidden="true">↗</span>
                  </TrackedLink>
                </li>
              ))}
            </ul>
          )}
          {leaders.length > 0 && (
            <details className="home-brand-disclosure" id="brand-leaders">
              <summary>See the most-mentioned brands</summary>
              <BrandScroller leaders={leaders} today={today} embedded />
            </details>
          )}
        </section>

        <div className="home-poll">
          <CategoryPoll />
        </div>
      </div>
    </div>
  );
}
