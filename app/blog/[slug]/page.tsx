import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getPostsWithLimit, readPostBySlug } from "@/lib/fs-utils";
import { BlockNoteRenderer } from "@/components/BlockNoteRenderer";
import { TableOfContents } from "@/components/TableOfContents";
import { LikeButton } from "@/components/LikeButton";
import { ShareButton } from "@/components/ShareButton";
import { CommentSection } from "@/components/CommentSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { formatDate } from "date-fns";

export async function generateStaticParams() {
  const posts = await getPostsWithLimit(100);
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await readPostBySlug(slug);

  if (!post) {
    return {
      title: "Post Not Found",
    };
  }

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      images: [post.bannerImage],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await readPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="max-w-5xl mx-auto px-6 pt-8">
        <Link href="/">
          <Button variant="ghost" size="sm" className="flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" />
            Back to Home
          </Button>
        </Link>
      </div>

      {/* Banner Section */}
      <div className="relative w-full h-96 bg-gradient-to-b from-muted to-background mb-12">
        <Image
          src={post.bannerImage}
          alt={post.title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />

        {/* Title Overlay */}
        <div className="absolute bottom-0 left-0 right-0 px-6 py-12 max-w-5xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span>{post.author}</span>
            <span>{formatDate(new Date(post.createdAt), "MMMM dd, yyyy")}</span>
            <span>{post.createdAt.split("T")[1].split(".")[0]}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-6 pb-20">
        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3 mb-12">
          <ShareButton slug={post.slug} />
          <LikeButton slug={post.slug} initialLikes={post.likes} />
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <article className="prose prose-lg dark:prose-invert max-w-none w-full">
              <BlockNoteRenderer content={post.content} />
            </article>
          </div>

          {/* Sidebar - TOC (sticky on large screens) */}
          <div className="lg:col-span-1">
            <TableOfContents content={post.content} />
          </div>
        </div>

        {/* Comments Section */}
        <div className="lg:col-span-3 mt-16">
          <CommentSection slug={post.slug} initialComments={post.comments} />
        </div>
      </div>
    </main>
  );
}
