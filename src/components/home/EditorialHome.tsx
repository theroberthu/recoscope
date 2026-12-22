import type { getCategoriesWithRuns, getLatestPublicSnapshot } from "@/lib/queries";
import type { BlogPost } from "@/lib/blog";
import type { BenchmarkVideo } from "@/lib/benchmark-video.mjs";
import { categoryLabel, watchPath } from "@/lib/video-watch.mjs";
import { displayAgent, validRank } from "@/lib/report-ranking.mjs";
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
  posts: BlogPost[];
  videos: BenchmarkVideo[];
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
  const unranked = snapshot.comparison.filter(row =>
    row.hasResponse && row.allBrands.length > 0 && !row.rankedBrands.some(brand => validRank(brand.rank) !== null)
  ).map(row => displayAgent(row.agent));
  const unrankedNames = new Intl.ListFormat("en", { type: "conjunction" }).format(unranked);
  const promptCount = snapshot.prompts.length;
  return (
    <>
      <div className="home-proof-meta">
        <span>Public benchmark · {snapshot.category.name}</span>
        <time dateTime={snapshot.run.run_date}>{formatSnapshotDate(snapshot.run.run_date)}</time>
      </div>
      <h2 id="feature-title">What happens when AI compares competing brands?</h2>
      {brands.length > 0 && (
        <table className="home-proof-table" aria-labelledby="feature-title" aria-describedby="home-proof-note">
          <thead>
            <tr><th scope="col">Brand</th><th scope="col">Mentioned in answers</th><th scope="col">Ranked first</th></tr>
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
        Mentions count all {snapshot.coverage.eligible} usable answers across {snapshot.coverage.models.length} AI assistants and {promptCount} saved prompt {promptCount === 1 ? "type" : "types"}.{" "}
        {rankedComparisons > 0
          ? `First places count only ${rankedComparisons} explicitly ranked comparative ${rankedComparisons === 1 ? "answer" : "answers"}.`
          : "No overall first places were recorded."}
        {unranked.length > 0 && (unranked.length === 1
          ? ` ${unrankedNames}’s comparative answer was unranked. Its brand mentions were retained.`
          : ` The comparative answers from ${unrankedNames} were unranked. Their brand mentions were retained.`)}
      </p>
      <p className="home-proof-caveat">
        Mentions can include alternatives or criticism. This dated snapshot does not establish product quality, sales or market share.
      </p>
      <TrackedLink href={href} event="benchmark_category_open" source="homepage-featured-brief" element="home_feature_report" className="home-text-link">
        Explore the findings and original answers <span aria-hidden="true">→</span>
      </TrackedLink>
    </>
  );
}

function ResearchShelf({ posts }: { posts: BlogPost[] }) {
  if (!posts.length) return null;
  return (
    <section className="home-content" data-journey-section="research" aria-labelledby="home-articles-title">
      <div className="home-section-heading">
        <h2 id="home-articles-title">What we’re learning about AI shopping recommendations</h2>
        <a href="/blog" className="home-text-link">Explore all research <span aria-hidden="true">→</span></a>
      </div>
      <ul className="home-article-list">
        {posts.map(post => {
          const photo = post.productFigure?.products[0] ?? post.comparison?.productPhotos?.[0];
          return (
            <li key={post.slug}>
              <a href={`/blog/${post.slug}`} className="home-article-link">
                {photo && <span className="home-article-image"><img src={photo.src} alt={photo.alt} loading="lazy" /></span>}
                <div className="home-article-copy">
                  <time dateTime={post.publish_date}>{formatSnapshotDate(post.publish_date)}</time>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <span className="home-content-action">Read the research <span aria-hidden="true">→</span></span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function BriefShelf({ videos }: { videos: BenchmarkVideo[] }) {
  if (!videos.length) return null;
  return (
    <section className="home-content" data-journey-section="briefs" aria-labelledby="home-briefs-title">
      <div className="home-section-heading">
        <h2 id="home-briefs-title">Understand the findings in under a minute</h2>
        <a href="/videos" className="home-text-link">Watch benchmark briefs <span aria-hidden="true">→</span></a>
      </div>
      <ul className="home-brief-list">
        {videos.map(video => (
          <li key={video.id}>
            <a href={watchPath(video)} className="home-brief-link">
              <span className="home-brief-poster">
                <img src={video.poster} alt="" width={1080} height={1920} loading="lazy" />
                <span aria-hidden="true" className="home-brief-play">▶</span>
              </span>
              <div className="home-brief-copy">
                <span className="home-brief-context">{categoryLabel(video)} · {video.collectedLabel}</span>
                <h3>{video.title}</h3>
                <span className="home-content-action">Watch the brief <span aria-hidden="true">→</span></span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function EditorialHome({ categories, snapshot, posts, videos, today }: Props) {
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
            <h1 id="journey-heading">See how AI recommends brands in your category.</h1>
            <p className="home-offer-deck">Explore how ChatGPT, Claude, Gemini and Perplexity mention brands, rank competitors and respond to different shopper needs.</p>
            <div className="home-offer-actions">
              <TrackedLink href="/demo" event="benchmark_browse_click" source="homepage-example" element="home_explained_report" className="button-primary">
                Explore an example report
              </TrackedLink>
              <TrackedLink href="/tracker" event="benchmark_browse_click" source="homepage" element="home_hero_benchmarks" className="home-text-link">
                Browse benchmarks <span aria-hidden="true">→</span>
              </TrackedLink>
            </div>
          </section>
          <section data-journey-section="example" className="home-proof" id="example" aria-labelledby="feature-title">
            {snapshot ? <Feature snapshot={snapshot} /> : (
              <>
                <p className="home-proof-meta">Public benchmark</p>
                <h2 id="feature-title">What happens when AI compares competing brands?</h2>
                <p className="home-proof-note">Read the shopper questions, rankings, and original AI answers in an example report.</p>
                <TrackedLink href="/demo" event="benchmark_browse_click" source="homepage-example" element="home_feature_report_fallback" className="home-text-link">Read the example report <span aria-hidden="true">→</span></TrackedLink>
              </>
            )}
          </section>
        </div>

        <ResearchShelf posts={posts} />
        <BriefShelf videos={videos} />

        <section className="home-research" id="categories" data-journey-section="categories" aria-labelledby="home-research-title">
          <div className="home-research-heading">
            <h2 id="home-research-title">Explore your industry</h2>
            <TrackedLink href="/tracker" event="benchmark_browse_click" source="homepage" element="home_all_categories" className="home-text-link">Find your category <span aria-hidden="true">→</span></TrackedLink>
          </div>
          {recent.length > 0 && (
            <ul className="home-recent">
              {recent.map(category => (
                <li key={category.slug}>
                  <TrackedLink href={`/tracker/${category.slug}?period=${encodeURIComponent(category.latest_period_label)}`} event="benchmark_category_open" source="homepage" className="home-recent-link">
                    <strong>{category.name}</strong>
                    <time dateTime={category.latest_run_date}>{formatSnapshotDate(category.latest_run_date)}</time>
                    <p>{category.finding}</p>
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
          <div className="home-poll">
            <CategoryPoll />
          </div>
        </section>

        <section className="home-intro" id="how-it-works" data-journey-section="process" aria-labelledby="home-intro-title">
          <div className="home-intro-heading">
            <h2 id="home-intro-title">How we measure AI recommendations</h2>
            <div>
              <p>We ask ChatGPT, Claude, Gemini, and Perplexity the same shopping questions and publish the dated findings, original prompts and captured answers.</p>
              <p>Mentions measure visibility. Explicit comparative ranks show recorded first choices. Answers can vary by session, prompt and model. These snapshots do not establish product quality, sales impact or why an assistant chose a brand.</p>
              <a href="/methodology" className="home-text-link">Read our methodology <span aria-hidden="true">→</span></a>
            </div>
          </div>
          <div id="what-is-recoscope" className="home-trailer">
            <IntroTrailer />
          </div>
        </section>

        <section className="home-audit" aria-labelledby="home-audit-title">
          <div className="home-audit-heading">
            <h2 id="home-audit-title">Curious how your own brand appears?</h2>
            <p>Get a free personalized report showing where your brand appears, who gets recommended first and what product claims to investigate.</p>
          </div>
          <div className="home-audit-details" data-journey-section="deliverables"><AuditDeliverables /></div>
          <div className="home-audit-action" data-journey-section="final_audit">
            <TrackedLink href="/audit?source=homepage" event="audit_cta_click" source="homepage" element="home_final_audit" className="home-secondary-audit">Request a free brand audit <span aria-hidden="true">→</span></TrackedLink>
            <p>Emailed within 48 hours · No call required</p>
          </div>
        </section>
      </div>
    </div>
  );
}
