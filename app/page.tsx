import { getAllPosts } from "@/lib/fs-utils";
import { PostsGrid } from "@/components/PostsGrid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export default async function HomePage() {
  const posts = await getAllPosts();

  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted/50">
      {/* Hero Section */}
      <section className="py-20 px-6 md:px-10 max-w-7xl mx-auto text-center">
        <div className="space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Inside Design: Stories and interviews
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Explore our collection of insightful articles, stories, and technical guides.
            Filter by tags, authors, or search to find what interests you.
          </p>

          {/* Newsletter Signup */}
          <div className="flex gap-2 max-w-md mx-auto">
            <Input
              type="email"
              placeholder="Enter your email"
              className="flex-1"
            />
            <Button>Subscribe</Button>
          </div>
        </div>
      </section>

      {/* Blog Posts with Filters */}
      <section className="py-16 px-6 md:px-10 max-w-7xl mx-auto">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Browse Articles</h2>
              <p className="text-muted-foreground">
                {posts.length} article{posts.length !== 1 ? "s" : ""} available
              </p>
            </div>
            <Link href="/admin">
              <Button variant="outline">Admin Dashboard</Button>
            </Link>
          </div>

          {posts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                No blog posts yet. Check back soon!
              </p>
              <Link href="/admin/create">
                <Button className="mt-4">Create First Post</Button>
              </Link>
            </div>
          ) : (
            <PostsGrid posts={posts} />
          )}
        </div>
      </section>
    </main>
  );
}