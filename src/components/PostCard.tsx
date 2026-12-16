import Link from "next/link";
import type { PostSummary } from "@/lib/blog";
import { postDate } from "@/lib/blog";

export default function PostCard({ post, headingLevel = "h3" }: { post: PostSummary; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const href = `/blog/${post.slug}`;
  return (
    <article className="group flex flex-col">
      <Link href={href} className="block overflow-hidden rounded-[var(--radius-xxxl)] bg-mint-100">
        <div className="relative aspect-[16/9] w-full">
          {post.featuredImage ? (
            // eslint-disable-next-line @next/next/no-img-element -- CMS images live on arbitrary hosts
            <img src={post.featuredImage} alt={post.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]" />
          ) : (
            <div className="flex h-full items-center justify-center text-[13px] font-semibold text-primary">StackVerdict</div>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        {post.category && <span className="eyebrow">{post.category.name}</span>}
        <Link href={href}>
          <Heading className="heading-3 mt-2 transition-colors group-hover:text-primary clamp-2">{post.title}</Heading>
        </Link>
        {post.excerpt && <p className="mt-2 text-[14px] leading-relaxed clamp-2">{post.excerpt}</p>}
        <div className="caption mt-3 flex items-center gap-2">
          {post.author?.name && <span className="text-body">{post.author.name}</span>}
          {post.author?.name && <span aria-hidden>·</span>}
          <time dateTime={post.publishedAt}>{postDate(post.publishedAt)}</time>
          <span aria-hidden>·</span>
          <span>{post.readTime}</span>
        </div>
      </div>
    </article>
  );
}
