"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import dynamic from "next/dynamic";
import { BlogPost, blogPostSchema, CreateBlogInput } from "@/lib/types";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { SlugInput } from "@/components/SlugInput";
import { TagInput } from "@/components/TagInput";
import { toast } from "sonner";
import Image from "next/image";

// Helper to validate URL format
const isValidUrl = (url: string) => {
  if (!url) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

const Editor = dynamic(() => import("@/components/Editor"), { ssr: false });

interface BlogFormProps {
  initialData?: BlogPost;
  isEditMode?: boolean;
}

export function BlogForm({
  initialData,
  isEditMode = false,
}: BlogFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CreateBlogInput>({
    resolver: zodResolver(blogPostSchema),
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      slug: initialData?.slug || "",
      author: initialData?.author || "",
      bannerImage: initialData?.bannerImage || "",
      thumbnailImage: initialData?.thumbnailImage || "",
      tags: initialData?.tags || [],
      content: initialData?.content || [],
    },
  });

  const onSubmit = async (data: CreateBlogInput) => {
    try {
      setIsSubmitting(true);

      const payload = {
        ...data,
      };

      const url = isEditMode ? `/api/posts/${initialData?.slug}` : "/api/posts";
      const method = isEditMode ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to save post");
      }

      const post = await response.json();
      toast.success(
        isEditMode ? "Post updated successfully!" : "Post created successfully!"
      );

      // Redirect to the blog post view
      router.push(`/blog/${post.slug}`);
    } catch (error) {
      console.error("Error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to save post"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Title */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="Your amazing blog post title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Brief description of your blog post"
                  {...field}
                  rows={3}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Slug */}
        <FormField
          control={form.control}
          name="slug"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Slug</FormLabel>
              <FormControl>
                <SlugInput
                  value={field.value}
                  onChange={field.onChange}
                  isEditMode={isEditMode}
                />
              </FormControl>
              <FormDescription>
                URL-friendly version of your title (lowercase, hyphens only)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Author */}
        <FormField
          control={form.control}
          name="author"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Author</FormLabel>
              <FormControl>
                <Input placeholder="Your name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Banner Image */}
        <FormField
          control={form.control}
          name="bannerImage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Banner Image URL</FormLabel>
              <FormControl>
                <Input
                  placeholder="https://example.com/banner.jpg"
                  {...field}
                />
              </FormControl>
              {field.value && isValidUrl(field.value) && (
                <div className="mt-2 relative w-full h-48 rounded-md overflow-hidden">
                  <Image
                    src={field.value}
                    alt="Banner preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Thumbnail Image */}
        <FormField
          control={form.control}
          name="thumbnailImage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Thumbnail Image URL</FormLabel>
              <FormControl>
                <Input
                  placeholder="https://example.com/thumbnail.jpg"
                  {...field}
                />
              </FormControl>
              {field.value && isValidUrl(field.value) && (
                <div className="mt-2 relative w-full h-40 rounded-md overflow-hidden">
                  <Image
                    src={field.value}
                    alt="Thumbnail preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Tags */}
        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tags</FormLabel>
              <FormControl>
                <TagInput
                  value={Array.isArray(field.value) ? field.value : []}
                  onChange={field.onChange}
                  placeholder="Type a tag and press Enter (max 10)"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Content Editor */}
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormDescription>
                Write your blog post content using the editor below
              </FormDescription>
              <div className="border rounded-lg p-4 bg-muted/30">
                <Editor
                  initialContent={field.value}
                  onSave={(content: string) => {
                    try {
                      const parsed = JSON.parse(content);
                      field.onChange(parsed);
                    } catch {
                      // Keep raw content
                    }
                  }}
                />
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Submit Button */}
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting
            ? "Saving..."
            : isEditMode
              ? "Update Post"
              : "Create Post"}
        </Button>
      </form>
    </Form>
  );
}
