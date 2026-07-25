import { BlogPost } from "@/data/blogs";
import { ArrowUpRight, Clock } from "lucide-react";

interface BlogCardProps {
  post: BlogPost;
  featured?: boolean;
}

const CATEGORY_COLORS: Record<string, string> = {
  "Game Reviews": "bg-puzzle-red/10 text-puzzle-red",
  "How to Play": "bg-puzzle-blue/10 text-puzzle-blue",
  "Party Ideas": "bg-puzzle-orange/10 text-puzzle-orange",
  "Gifting Guides": "bg-[#CA8A04]/10 text-[#CA8A04]",
  "Wellness & Play": "bg-puzzle-green/10 text-puzzle-green",
};

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function BlogCard({ post, featured = false }: BlogCardProps) {
  const categoryClass =
    CATEGORY_COLORS[post.category] ?? "bg-brand-text/10 text-brand-text/80";

  return (
    <a
      href={`/blog/${post.slug}`}
      className={`group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-brand-text/8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${
        featured ? "md:col-span-2" : ""
      }`}
    >
      {/* Top accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#CA8A04] via-puzzle-red to-puzzle-blue" />

      <div className="flex flex-col flex-1 p-6 md:p-7">
        {/* Category + Read time */}
        <div className="flex items-center justify-between mb-4">
          <span
            className={`inline-block text-[10px] font-display font-black tracking-widest uppercase px-2.5 py-1 rounded-full ${categoryClass}`}
          >
            {post.category}
          </span>
          <span className="flex items-center gap-1 text-[11px] text-brand-text/50 font-medium">
            <Clock className="w-3 h-3" />
            {post.readTime} min read
          </span>
        </div>

        {/* Title */}
        <h3
          className={`font-display font-bold leading-snug text-brand-text group-hover:text-puzzle-blue transition-colors duration-200 mb-3 ${
            featured ? "text-xl md:text-2xl" : "text-lg"
          }`}
        >
          {post.title}
        </h3>

        {/* Excerpt */}
        <p className="text-sm text-brand-text/65 leading-relaxed flex-1 line-clamp-3">
          {post.excerpt}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-brand-text/8">
          <span className="text-[11px] text-brand-text/45">
            {formatDate(post.publishedAt)}
          </span>
          <span className="flex items-center gap-1 text-xs font-display font-black tracking-wide text-puzzle-blue group-hover:gap-2 transition-all duration-200">
            Read more
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
          </span>
        </div>
      </div>
    </a>
  );
}
