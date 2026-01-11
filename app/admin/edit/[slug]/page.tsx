"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PasswordProtection } from "@/components/PasswordProtection";
import { BlogForm } from "@/components/BlogForm";
import { BlogPost } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function EditPostPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${slug}`);
        if (response.status === 404) {
          setNotFound(true);
          return;
        }
        if (!response.ok) throw new Error("Failed to fetch post");
        const data = await response.json();
        setPost(data);
      } catch (error) {
        console.error("Error fetching post:", error);
        toast.error("Failed to load post");
        router.push("/admin");
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background py-10">
        <div className="max-w-4xl mx-auto px-6 space-y-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-background py-10 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Post not found</h1>
          <p className="text-muted-foreground mb-6">
            The post you're looking for doesn't exist.
          </p>
          <button
            onClick={() => router.push("/admin")}
            className="text-primary hover:underline"
          >
            Back to admin
          </button>
        </div>
      </div>
    );
  }

  return (
    <PasswordProtection>
      <div className="min-h-screen bg-background py-10">
        <div className="max-w-4xl mx-auto px-6">
          <div className="mb-10">
            <h1 className="text-4xl font-bold mb-2">Edit Post</h1>
            <p className="text-muted-foreground">Update your blog post</p>
          </div>

          {post && <BlogForm initialData={post} isEditMode={true} />}
        </div>
      </div>
    </PasswordProtection>
  );
}
