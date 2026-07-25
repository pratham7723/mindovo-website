import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import SmoothScrollProvider from "@/components/ui/SmoothScrollProvider";
import BlogPostLayout from "@/components/blog/BlogPostLayout";
import { blogs, getBlogBySlug, getRelatedBlogs } from "@/data/blogs";
import { absoluteUrl, jsonLd, siteConfig, breadcrumbJsonLd } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return blogs.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.keywords,
    authors: [{ name: post.author.name, url: siteConfig.url }],
    creator: "Mindovo",
    publisher: "Mindovo",
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: `${post.title} | Mindovo Blog`,
      description: post.excerpt,
      type: "article",
      publishedTime: new Date(post.publishedAt).toISOString(),
      modifiedTime: post.updatedAt
        ? new Date(post.updatedAt).toISOString()
        : new Date(post.publishedAt).toISOString(),
      locale: "en_IN",
      siteName: "Mindovo",
      url: `/blog/${post.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) notFound();

  const related = getRelatedBlogs(slug, 3);

  const articleJsonLd = {
    "@type": "BlogPosting",
    "@id": absoluteUrl(`/blog/${post.slug}`),
    headline: post.title,
    description: post.excerpt,
    url: absoluteUrl(`/blog/${post.slug}`),
    datePublished: new Date(post.publishedAt).toISOString(),
    dateModified: post.updatedAt
      ? new Date(post.updatedAt).toISOString()
      : new Date(post.publishedAt).toISOString(),
    keywords: post.keywords.join(", "),
    author: {
      "@type": "Organization",
      name: "Mindovo",
      url: siteConfig.url,
    },
    publisher: {
      "@id": `${siteConfig.url}/#organization`,
    },
    inLanguage: "en-IN",
    isPartOf: {
      "@type": "Blog",
      "@id": `${siteConfig.url}/blog#blog`,
      name: "Mindovo Blog",
      url: absoluteUrl("/blog"),
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(`/blog/${post.slug}`),
    },
    articleSection: post.category,
  };

  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@graph": [articleJsonLd, breadcrumbs],
          }),
        }}
      />
      <SmoothScrollProvider>
        <Navbar />
        <BlogPostLayout post={post} related={related} />
        <Footer />
      </SmoothScrollProvider>
    </>
  );
}
