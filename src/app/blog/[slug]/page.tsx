import { articleSocialImage, hasArticleSocialCard } from "@/lib/social-image.mjs";
import { articleTimestamp } from "@/lib/seo.mjs";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBySlug, type BlogPost } from "@/lib/blog";
import { ArticleSchema, BreadcrumbSchema } from "@/components/seo/JsonLd";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDate(d: string): string {
  const parts = d.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!parts) return d;
  return `${MONTHS[parseInt(parts[2], 10) - 1]} ${parseInt(parts[3], 10)}, ${parts[1]}`;
}

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Not Found" };
  const image = articleSocialImage(post.slug);
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      images: [image],
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: articleTimestamp(post.published_at ?? post.publish_date),
      modifiedTime: articleTimestamp(post.modified_at ?? post.modified_date),
      authors: [post.author],
    },
    ...(hasArticleSocialCard(post.slug) && {
      twitter: {
        card: "summary_large_image",
        site: "@recoscope",
        title: post.title,
        description: post.excerpt,
        images: [image],
      },
    }),
  };
}

function headingId(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function isTableStart(line: string, divider = "") {
  return line.trim().startsWith("|") && /^\|(?:\s*:?-{3,}:?\s*\|)+$/.test(divider.trim());
}

function tableCells(line: string) {
  return line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
}

function MarkdownTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  const labelWidth = headers.length === 3 ? "w-[32%] sm:w-[24%]" : "w-[24%]";
  return (
    <table className="w-full table-fixed border-collapse text-left text-sm leading-snug text-[var(--ink)]">
      <thead className="bg-[var(--surface-light)]">
        <tr className="border-y border-[var(--line)]">
          {headers.map((header, index) => (
            <th key={index} scope="col" className={`break-words px-2 py-3 sm:px-4 ${index === 0 ? labelWidth : ""}`}>
              {renderInline(header)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, ...values], index) => (
          <tr key={index} className="border-b border-[var(--line)]">
            <th scope="row" className="break-words px-2 py-3 align-top font-medium sm:px-4">{renderInline(label)}</th>
            {headers.slice(1).map((_, column) => (
              <td key={column} className="break-words px-2 py-3 align-top tabular-nums sm:px-4">{renderInline(values[column] ?? "")}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const PRODUCT_PHOTOS_MARKER = "<!-- product photos -->";

function ProductFigure({ figure }: { figure: NonNullable<BlogPost["productFigure"]> }) {
  return (
    <figure id="product-photos" className="!mb-8 !mt-7 scroll-mt-28">
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-[var(--line)] bg-[var(--line)]">
        {figure.products.map((product) => (
          <li key={product.src} className="min-w-0 bg-[var(--surface-light)]">
            <div className="relative h-32 bg-white sm:h-48 md:h-52">
              <div className="absolute inset-2 sm:inset-4">
                <Image
                  src={product.src}
                  alt={product.alt}
                  fill
                  sizes="(min-width: 768px) 350px, 45vw"
                  className="object-contain"
                />
              </div>
            </div>
            <p className="px-3 py-2.5 text-sm font-semibold leading-snug text-[var(--ink)] sm:px-4">
              {product.label}
            </p>
          </li>
        ))}
      </ul>
      <figcaption className="mt-2.5 text-sm leading-relaxed text-[var(--secondary)]">
        {renderInline(figure.caption)}
      </figcaption>
    </figure>
  );
}

function renderMarkdown(content: string, comparison?: BlogPost["comparison"], productFigure?: BlogPost["productFigure"]) {
  const lines = content.trim().split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === PRODUCT_PHOTOS_MARKER) {
      if (productFigure) elements.push(<ProductFigure key={key++} figure={productFigure} />);
      i++;
    } else if (line.trim() === "---") {
      elements.push(<hr key={key++} className="my-10 border-white/5" />);
      i++;
    } else if (isTableStart(line, lines[i + 1])) {
      const headers = tableCells(line);
      const rows: string[][] = [];
      i += 2;
      while (lines[i]?.trim().startsWith("|")) {
        rows.push(tableCells(lines[i]));
        i++;
      }
      elements.push(<MarkdownTable key={key++} headers={headers} rows={rows} />);
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3
          id={headingId(line.slice(4))}
          key={key++}
          className="mt-10 text-lg font-semibold text-white"
        >
          {line.slice(4)}
        </h3>,
      );
      i++;
    } else if (line.startsWith("## ")) {
      const title = line.slice(3);
      const id = headingId(title);
      elements.push(
        <h2
          id={id}
          key={key++}
          className="mt-12 text-xl font-bold text-white"
        >
          {title}
        </h2>,
      );
      if (comparison?.firstPlaces?.section === id) {
        elements.push(
          <FirstPlaceFigure key={key++} brands={comparison.brands} firstPlaces={comparison.firstPlaces} />,
        );
      }
      i++;
    } else if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <blockquote
          key={key++}
          className="my-6 border-l-2 border-cyan/40 pl-6 italic text-white/50"
        >
          {quoteLines.join(" ")}
        </blockquote>,
      );
    } else if (line.match(/^\d+\. /)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^\d+\. /)) {
        items.push(lines[i].replace(/^\d+\.\s*/, ""));
        i++;
      }
      elements.push(
        <ol
          key={key++}
          className="my-4 list-decimal space-y-2 pl-6 text-[#c8ccd0]"
        >
          {items.map((item, j) => (
            <li key={j}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].startsWith("- ") || lines[i].startsWith("* "))
      ) {
        items.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <ul
          key={key++}
          className="my-4 list-disc space-y-2 pl-6 text-[#c8ccd0]"
        >
          {items.map((item, j) => (
            <li key={j}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
    } else if (line.trim() === "") {
      i++;
    } else {
      const paraLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        lines[i].trim() !== PRODUCT_PHOTOS_MARKER &&
        !lines[i].startsWith("#") &&
        !lines[i].startsWith("> ") &&
        !lines[i].startsWith("- ") &&
        !lines[i].startsWith("* ") &&
        !isTableStart(lines[i], lines[i + 1]) &&
        !lines[i].match(/^\d+\. /)
      ) {
        paraLines.push(lines[i]);
        i++;
      }
      elements.push(
        <p key={key++} className="text-[#c8ccd0]">
          {renderInline(paraLines.join(" "))}
        </p>,
      );
    }
  }

  return elements;
}

function renderInline(text: string): React.ReactNode {
  const tokens = text.split(/(`[^`]+`|\[([^\]]+)\]\(([^)]+)\)|\*\*[^*]+\*\*)/g);
  const result: React.ReactNode[] = [];
  let idx = 0;

  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const codeRegex = /`([^`]+)`/g;
  const boldRegex = /\*\*([^*]+)\*\*/g;
  const combined = /(`[^`]+`|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*)/g;

  let lastIndex = 0;
  let match;
  while ((match = combined.exec(text)) !== null) {
    if (match.index > lastIndex) {
      result.push(text.slice(lastIndex, match.index));
    }
    const full = match[0];
    if (full.startsWith("`")) {
      result.push(
        <code
          key={idx++}
          className="rounded bg-cyan/10 px-1.5 py-0.5 font-mono text-[13px] text-cyan"
        >
          {full.slice(1, -1)}
        </code>,
      );
    } else if (full.startsWith("[")) {
      const lm = /\[([^\]]+)\]\(([^)]+)\)/.exec(full);
      if (lm) {
        result.push(
          <a
            key={idx++}
            href={lm[2]}
            className="text-cyan/60 underline underline-offset-2 transition-colors hover:text-cyan"
          >
            {lm[1]}
          </a>,
        );
      }
    } else if (full.startsWith("**")) {
      result.push(
        <strong key={idx++} className="font-semibold text-white">
          {full.slice(2, -2)}
        </strong>,
      );
    }
    lastIndex = match.index + full.length;
  }
  if (lastIndex < text.length) {
    result.push(text.slice(lastIndex));
  }
  return result;
}

function ComparisonTable({ comparison }: { comparison: NonNullable<BlogPost["comparison"]> }) {
  return (
    <table className="mt-6 w-full table-fixed border-collapse text-left text-sm text-[var(--ink)]">
      <caption className="mb-3 text-left text-base font-semibold">{comparison.caption}</caption>
      <thead className="bg-[var(--surface-light)]">
        <tr className="border-y border-[var(--line)]">
          <th scope="col" className="w-[40%] px-2 py-3 sm:px-4">{comparison.rowHeading ?? "Metric"}</th>
          {comparison.brands.map((brand, index) => {
            const photo = comparison.productPhotos?.[index];
            return (
              <th scope="col" key={brand} className="break-words px-1.5 py-3 text-center sm:px-4">
                {photo && (
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={520}
                    height={520}
                    sizes="(min-width: 640px) 112px, 72px"
                    className="mx-auto mb-2 h-[72px] w-[72px] object-contain sm:h-28 sm:w-28"
                  />
                )}
                {brand}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {comparison.rows.map((row) => (
          <tr key={row.metric} className="border-b border-[var(--line)]">
            <th scope="row" className="px-2 py-3 font-medium sm:px-4">{renderInline(row.metric)}</th>
            {row.values.map((value, index) => <td key={comparison.brands[index]} className="px-2 py-3 text-center font-semibold tabular-nums sm:px-4">{value}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

type Comparison = NonNullable<BlogPost["comparison"]>;

function FirstPlaceFigure({
  brands,
  firstPlaces,
}: {
  brands: Comparison["brands"];
  firstPlaces: NonNullable<Comparison["firstPlaces"]>;
}) {
  const total = firstPlaces.assistants.flat().length;
  return (
    <figure className="border-y border-[var(--line)] bg-[var(--surface-light)] px-4 py-4 text-sm text-[var(--ink)] sm:px-5">
      <figcaption className="mb-3 font-semibold">{firstPlaces.caption}</figcaption>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:gap-x-6">
        {brands.map((brand, index) => {
          const assistants = firstPlaces.assistants[index];
          return (
            <div key={brand} className="min-w-0">
              <dt className="font-semibold">{brand}</dt>
              <dd className="mt-1">
                <strong className="text-2xl font-semibold tabular-nums">{assistants.length}/{total}</strong>
                <div aria-hidden="true" className="my-2 h-1.5 bg-[var(--line)]">
                  <div className="h-full bg-[var(--brand)]" style={{ width: `${total ? assistants.length / total * 100 : 0}%` }} />
                </div>
                <span className="text-[var(--secondary)]">{assistants.join(", ")}</span>
              </dd>
            </div>
          );
        })}
      </dl>
    </figure>
  );
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const baseUrl = "https://www.getrecoscope.com";
  const headings = post.content
    .split("\n")
    .filter((line) => line.startsWith("## "))
    .map((line) => line.slice(3));
  const category = post.category ?? (post.slug.includes("lawn-fertilizer") ? "lawn-fertilizer" : "");

  return (
    <div className="bg-dot-grid min-h-screen">
      <ArticleSchema
        headline={post.title}
        description={post.excerpt}
        datePublished={post.published_at ?? post.publish_date}
        dateModified={post.modified_at ?? post.modified_date}
        imagePaths={[
          ...(post.comparison?.productPhotos ?? []),
          ...(post.productFigure?.products ?? []),
        ].map((photo) => photo.src)}
        authorName={post.author}
        url={`${baseUrl}/blog/${post.slug}`}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: baseUrl },
          { name: "Research", url: `${baseUrl}/blog` },
          { name: post.title, url: `${baseUrl}/blog/${post.slug}` },
        ]}
      />

      <article className={`mx-auto max-w-3xl pb-20 ${post.comparison || post.productFigure ? "px-4 pt-7 sm:px-6 sm:pt-12" : "px-6 pt-20"}`}>
        <p className="font-mono text-[11px] text-white/25">
          <time dateTime={articleTimestamp(post.published_at) ?? post.publish_date}>
            {formatDate(post.publish_date)}
          </time> &middot; {post.author}
        </p>
        <h1 className={`mt-4 font-bold tracking-tight text-white sm:text-4xl ${post.comparison ? "text-[28px] leading-[1.15]" : "text-3xl"}`}>
          {post.title}
        </h1>

        {post.comparison ? (
          <>
            <p className="mt-4 text-base leading-relaxed text-[var(--secondary)]">{post.excerpt}</p>
            <ComparisonTable comparison={post.comparison} />
            {post.comparison.productPhotos && (
              <p className="mt-2 text-sm text-[var(--secondary)]">Example product packaging. Counts are for each brand.</p>
            )}
          </>
        ) : !post.productFigure && (
          <div className="rule-summary">
            <p className="eyebrow">At a glance</p>
            <p>{post.excerpt}</p>
          </div>
        )}
        {headings.length > 2 && (
          <details className="contents-disclosure">
            <summary>In this article</summary>
            <nav aria-label="Article contents">
              {headings.map((title) => (
                <a key={title} href={`#${headingId(title)}`}>
                  {title}
                </a>
              ))}
            </nav>
          </details>
        )}
        <div className={`${post.productFigure ? "mt-6" : "mt-10"} space-y-4 text-base leading-[1.8]`}>
          {renderMarkdown(post.content, post.comparison, post.productFigure)}
        </div>

        <aside className="audit-callout mt-12">
          <div>
            <h2>Explore the evidence for your category.</h2>
            <p>Inspect a dated report or get an audit of your own brand.</p>
            <a
              href={category ? `/tracker/${category}` : "/tracker"}
              className="text-link"
            >
              Browse supporting reports →
            </a>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="/audit?source=research" className="button-primary">
              Get a free brand audit
            </a>
            <a
              href={category ? `/subscribe?category=${category}` : "/subscribe"}
              className="button-secondary"
            >
              Get report updates
            </a>
          </div>
        </aside>
        <div className="mt-16 border-t border-white/5 pt-8">
          <a
            href="/blog"
            className="font-mono text-[12px] font-medium text-cyan/60 transition-colors hover:text-cyan"
          >
            &larr; All research
          </a>
        </div>
      </article>
    </div>
  );
}
