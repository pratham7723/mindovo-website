import { BlogPost } from "@/data/blogs";
import { Clock, ArrowLeft, ArrowUpRight } from "lucide-react";
import BlogCard from "./BlogCard";

interface BlogPostLayoutProps {
  post: BlogPost;
  related: BlogPost[];
}

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const CATEGORY_COLORS: Record<string, string> = {
  "Game Reviews": "bg-puzzle-red/10 text-puzzle-red border-puzzle-red/20",
  "How to Play": "bg-puzzle-blue/10 text-puzzle-blue border-puzzle-blue/20",
  "Party Ideas": "bg-puzzle-orange/10 text-puzzle-orange border-puzzle-orange/20",
  "Gifting Guides": "bg-[#CA8A04]/10 text-[#CA8A04] border-[#CA8A04]/20",
  "Wellness & Play": "bg-puzzle-green/10 text-puzzle-green border-puzzle-green/20",
};

export default function BlogPostLayout({ post, related }: BlogPostLayoutProps) {
  const categoryClass =
    CATEGORY_COLORS[post.category] ?? "bg-brand-text/10 text-brand-text border-brand-text/20";

  return (
    <main className="flex-1 bg-brand-bg pt-24">
      {/* Hero / Header */}
      <div className="max-w-4xl mx-auto px-6 md:px-8 pt-8 pb-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8">
          <a
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-display font-black tracking-widest uppercase text-brand-text/60 hover:text-brand-text transition-colors duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </a>
        </nav>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <span
            className={`inline-block text-[10px] font-display font-black tracking-widest uppercase px-3 py-1.5 rounded-full border ${categoryClass}`}
          >
            {post.category}
          </span>
          <span className="flex items-center gap-1 text-xs text-brand-text/50">
            <Clock className="w-3.5 h-3.5" />
            {post.readTime} min read
          </span>
          <span className="text-xs text-brand-text/40">
            {formatDate(post.publishedAt)}
          </span>
        </div>

        {/* Title */}
        <h1 className="font-display font-black text-3xl md:text-4xl lg:text-5xl leading-tight text-brand-text mb-6">
          {post.title}
        </h1>

        {/* Excerpt / Lead */}
        <p className="text-lg md:text-xl text-brand-text/70 leading-relaxed font-medium border-l-4 border-[#CA8A04] pl-5">
          {post.excerpt}
        </p>

        {/* Divider */}
        <div className="h-px bg-brand-text/10 mt-10 mb-10" />
      </div>

      {/* Article body */}
      <article className="max-w-3xl mx-auto px-6 md:px-8 pb-20">
        <div
          className="
            text-[17px] leading-[1.8] text-brand-text/75
            [&_h2]:font-display [&_h2]:font-bold [&_h2]:text-2xl [&_h2]:text-brand-text
            [&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:pb-3
            [&_h2]:border-b [&_h2]:border-brand-text/10 [&_h2]:tracking-tight
            [&_h3]:font-display [&_h3]:font-bold [&_h3]:text-xl [&_h3]:text-brand-text
            [&_h3]:mt-8 [&_h3]:mb-3
            [&_p]:mb-4
            [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1
            [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4 [&_ol]:flex [&_ol]:flex-col [&_ol]:gap-2
            [&_li]:text-brand-text/75 [&_li]:leading-[1.7]
            [&_strong]:font-bold [&_strong]:text-brand-text
            [&_em]:italic
            [&_a]:text-puzzle-blue [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-2
            [&_blockquote]:border-l-4 [&_blockquote]:border-[#CA8A04] [&_blockquote]:pl-5
            [&_blockquote]:italic [&_blockquote]:text-brand-text/60 [&_blockquote]:my-6
          "
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* CTA block */}
        <div className="mt-16 bg-brand-text rounded-2xl p-8 md:p-10 text-center">
          <p className="text-[#CA8A04] text-xs font-display font-black tracking-widest uppercase mb-3">
            Ready to Play?
          </p>
          <h3 className="text-white font-display font-black text-2xl md:text-3xl mb-4 leading-tight">
            Shop Mindovo Games & Puzzles
          </h3>
          <p className="text-white/60 text-sm mb-7 max-w-md mx-auto">
            Premium party games, card games, and jigsaw puzzles. Made in India. Available on Amazon India and mindovo.in.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="/products"
              className="inline-flex items-center justify-center gap-1.5 bg-[#CA8A04] text-white font-display text-xs font-black tracking-widest uppercase px-7 py-3.5 rounded-full hover:bg-[#B8790A] transition-colors duration-200"
            >
              Browse Products
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="/products/bollywood-battle"
              className="inline-flex items-center justify-center gap-1.5 bg-white/10 text-white font-display text-xs font-black tracking-widest uppercase px-7 py-3.5 rounded-full hover:bg-white/20 transition-colors duration-200"
            >
              Bollywood Battle
            </a>
          </div>
        </div>
      </article>

      {/* Related posts */}
      {related.length > 0 && (
        <section className="bg-white border-t border-brand-text/8 py-16">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <h2 className="font-display font-black text-xl text-brand-text mb-8 tracking-tight">
              More from Mindovo Blog
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((p) => (
                <BlogCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
