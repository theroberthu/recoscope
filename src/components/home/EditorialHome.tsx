import type { getCategoriesWithRuns, getLatestPublicSnapshot } from "@/lib/queries";
import { homeFeatureEvidence } from "@/lib/home-feature-evidence.mjs";
import { formatSnapshotDate } from "@/lib/discovery.mjs";
import { homeBrandLeaders } from "@/lib/home-brand-leaders.mjs";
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
  const href = `/tracker/${snapshot.category.slug}?period=${encodeURIComponent(snapshot.run.period_label)}`;
  const { brands, rankedComparisons } = homeFeatureEvidence(snapshot);
  const [mostMentioned, otherBrand] = brands;
  const differentLeaders = mostMentioned && otherBrand
    && mostMentioned.mentionCount > otherBrand.mentionCount
    && mostMentioned.firstPlaces !== null && otherBrand.firstPlaces !== null
    && mostMentioned.firstPlaces < otherBrand.firstPlaces;
  const title = differentLeaders ? "More mentions, fewer first-place picks." : "How brands show up in AI answers";
  return (
    <>
      <div className="home-proof-meta">
        <span>Public benchmark · {snapshot.category.name}</span>
        <time dateTime={snapshot.run.run_date}>{formatSnapshotDate(snapshot.run.run_date)}</time>
      </div>
      <h2 id="feature-title">{title}</h2>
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
                  <td className={differentLeaders && brand === otherBrand ? "home-proof-first" : undefined}>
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
          ? `${snapshot.coverage.eligible} usable answers · ${rankedComparisons} ranked comparisons`
          : `${snapshot.coverage.eligible} usable answers. No overall first places were recorded.`}
      </p>
      <TrackedLink href={href} event="benchmark_category_open" source="homepage-featured-brief" element="home_feature_report" className="home-text-link">
        See the benchmark <span aria-hidden="true">→</span>
      </TrackedLink>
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
            <h1 id="journey-heading">See if AI recommends your brand.</h1>
            <p className="home-offer-deck">Get a free report showing where your brand appears in AI shopping answers and which competitors get picked first.</p>
            <div className="home-offer-actions">
              <TrackedLink href="/audit?source=homepage" event="audit_cta_click" source="homepage" element="home_hero_audit" className="button-primary">
                Get my free brand audit
              </TrackedLink>
            </div>
            <p className="home-offer-timing">Emailed within 48 hours · No call required</p>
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
          <h2 id="home-audit-title" data-journey-section="process">Inside your audit</h2>
          <div className="home-audit-details" data-journey-section="deliverables"><AuditDeliverables /></div>
          <div className="home-audit-action" data-journey-section="final_audit">
            <TrackedLink href="/audit?source=homepage" event="audit_cta_click" source="homepage" element="home_final_audit" className="home-text-link">Request an audit <span aria-hidden="true">→</span></TrackedLink>
          </div>
        </section>

        <section className="home-intro" id="what-is-recoscope" aria-labelledby="home-intro-title">
          <div className="home-intro-heading">
            <h2 id="home-intro-title">What is RecoScope?</h2>
            <p>We ask ChatGPT, Claude, Gemini, and Perplexity the same shopping questions. The public benchmarks show the original answers and how brand mentions and rankings differ.</p>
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
