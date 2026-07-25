import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import SmoothScrollProvider from "@/components/ui/SmoothScrollProvider";
import BlogCard from "@/components/blog/BlogCard";
import { blogs } from "@/data/blogs";
import { absoluteUrl, jsonLd, siteConfig } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Blog | Party Games, Bollywood Battle & Jigsaw Puzzle Tips",
  description:
    "The Mindovo blog — game reviews, how-to guides, party ideas, and gifting inspiration. Covering Bollywood Battle card game, party games India, jigsaw puzzles, and screen-free play.",
  keywords: [
    "Mindovo blog",
    "Bollywood Battle card game",
    "Bollywood Battle",
    "party games India",
    "party card games India",
    "jigsaw puzzle tips India",
    "family game night India",
    "Indian party games",
    "game night ideas India",
    "Mindovo games",
  ],
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Mindovo Blog | Party Games, Bollywood Battle & Jigsaw Puzzle Tips",
    description:
      "Game reviews, how-to guides, party ideas, and gifting inspiration from Mindovo — India's premium party games and jigsaw puzzle brand.",
    type: "website",
    locale: "en_IN",
    siteName: "Mindovo",
  },
};

export default function BlogPage() {
  const [featured, ...rest] = blogs;

  const blogListJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${siteConfig.url}/blog#blog`,
    name: "Mindovo Blog",
    description:
      "Game reviews, how-to guides, party ideas, and gifting inspiration from Mindovo — India's premium party games and jigsaw puzzle brand.",
    url: absoluteUrl("/blog"),
    publisher: { "@id": `${siteConfig.url}/#organization` },
    blogPost: blogs.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      url: absoluteUrl(`/blog/${post.slug}`),
      datePublished: post.publishedAt,
      keywords: post.keywords.join(", "),
      author: {
        "@type": "Organization",
        name: "Mindovo",
        url: siteConfig.url,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(blogListJsonLd) }}
      />
      <SmoothScrollProvider>
        <Navbar />
        <main className="flex-1 pt-24 bg-brand-bg">
          {/* Page header */}
          <div className="max-w-7xl mx-auto px-6 md:px-8 pt-12 pb-10">
            <div className="flex flex-col items-start gap-3 max-w-2xl">
              <span className="text-[10px] font-display font-black tracking-widest uppercase text-[#CA8A04]">
                Mindovo Journal
              </span>
              <h1 className="font-display font-black text-4xl md:text-5xl lg:text-6xl text-brand-text leading-tight">
                Games, Play &<br />
                Gifting Guides
              </h1>
              <p className="text-brand-text/65 text-lg leading-relaxed mt-2 max-w-xl">
                Expert reviews, how-to guides, and inspiration for Bollywood Battle, party games, jigsaw puzzles, and screen-free family fun.
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <div className="h-px bg-brand-text/10 mb-12" />
          </div>

          {/* Featured + grid */}
          <div className="max-w-7xl mx-auto px-6 md:px-8 pb-20">
            {/* Featured post (full-width emphasis) */}
            {featured && (
              <div className="mb-8">
                <BlogCard post={featured} featured />
              </div>
            )}

            {/* Remaining posts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {rest.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          </div>

          {/* Bottom CTA strip */}
          <div className="bg-brand-text py-16">
            <div className="max-w-4xl mx-auto px-6 md:px-8 text-center">
              <p className="text-[#CA8A04] text-[10px] font-display font-black tracking-widest uppercase mb-3">
                Shop Mindovo
              </p>
              <h2 className="text-white font-display font-black text-3xl md:text-4xl mb-6">
                Play More. Screen Less.
              </h2>
              <p className="text-white/55 mb-8 max-w-md mx-auto">
                Bollywood Battle card game and Mindovo Jigsaw Puzzle — premium Indian party games shipped across India.
              </p>
              <a
                href="/products"
                className="inline-flex items-center gap-1.5 bg-[#CA8A04] text-white font-display text-xs font-black tracking-widest uppercase px-8 py-4 rounded-full hover:bg-[#B8790A] transition-colors duration-200"
              >
                Browse All Products
              </a>
            </div>
          </div>
        </main>
        <Footer />
      </SmoothScrollProvider>
    </>
  );
}
