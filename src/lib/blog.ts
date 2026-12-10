import fs from "fs";
import path from "path";
import matter from "gray-matter";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export interface BlogPost {
  slug: string;
  title: string;
  publish_date: string;
  modified_date?: string;
  /** Verified first public deployment and material update, including timezone. */
  published_at?: string;
  modified_at?: string;
  excerpt: string;
  author: string;
  tags: string[];
  category?: string;
  productFigure?: {
    caption: string;
    products: [{ src: string; alt: string; label: string }, { src: string; alt: string; label: string }];
  };
  comparison?: {
    caption: string;
    rowHeading?: string;
    brands: [string, string];
    rows: { metric: string; values: [string, string] }[];
    productPhotos?: [{ src: string; alt: string }, { src: string; alt: string }];
    firstPlaces?: {
      section: string;
      caption: string;
      assistants: [string[], string[]];
    };
  };
  content: string;
}

export function getAllPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".mdx"));
  return files
    .map((file) => {
      const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf-8");
      const { data, content } = matter(raw);
      return {
        slug: data.slug ?? file.replace(/\.mdx$/, ""),
        title: data.title ?? "Untitled",
        publish_date: data.publish_date ?? "",
        modified_date: data.modified_date,
        published_at: data.published_at,
        modified_at: data.modified_at,
        excerpt: data.excerpt ?? "",
        author: data.author ?? "RecoScope",
        tags: data.tags ?? [],
        category: data.category,
        productFigure: data.productFigure,
        comparison: data.comparison,
        content,
      };
    })
    .sort((a, b) => (b.publish_date > a.publish_date ? 1 : -1));
}

export function getPostBySlug(slug: string): BlogPost | null {
  const posts = getAllPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}
