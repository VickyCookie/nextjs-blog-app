"use client";

import { PasswordProtection } from "@/components/PasswordProtection";
import { BlogForm } from "@/components/BlogForm";

export default function CreatePostPage() {
  return (
    <PasswordProtection>
      <div className="min-h-screen bg-background py-10">
        <div className="max-w-4xl mx-auto px-6">
          <div className="mb-10">
            <h1 className="text-4xl font-bold mb-2">Create New Post</h1>
            <p className="text-muted-foreground">
              Write and publish your next amazing blog post
            </p>
          </div>

          <BlogForm />
        </div>
      </div>
    </PasswordProtection>
  );
}
