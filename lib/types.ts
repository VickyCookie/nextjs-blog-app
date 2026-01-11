import { z } from "zod";

// Blog Post Comment
export interface Comment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

// Core Blog Post
export interface BlogPost {
  title: string;
  description: string;
  slug: string;
  author: string;
  bannerImage: string;
  thumbnailImage: string;
  tags: string[];
  content: any; // BlockNote JSON document
  likes: number;
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

// Form data for creating/updating
export interface BlogFormData {
  title: string;
  description: string;
  slug: string;
  author: string;
  bannerImage: string;
  thumbnailImage: string;
  tags: string;
  content: any;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PostsResponse {
  posts: BlogPost[];
  total: number;
}

export interface SlugValidationResponse {
  valid: boolean;
  available: boolean;
  message: string;
}

// Zod validation schemas
const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const blogPostSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().min(1, "Description is required").max(500),
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(slugRegex, "Slug must be lowercase with hyphens, no spaces"),
  author: z.string().min(1, "Author is required").max(100),
  bannerImage: z.string().url("Banner image must be a valid URL"),
  thumbnailImage: z.string().url("Thumbnail image must be a valid URL"),
  tags: z
    .array(z.string().min(1))
    .min(1, "At least one tag is required")
    .max(10),
  content: z.any().refine((val) => val && Array.isArray(val) && val.length > 0, {
    message: "Content cannot be empty",
  }),
});

export const slugValidationSchema = z.object({
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(slugRegex, "Invalid slug format"),
});

// Type for form submission
export type CreateBlogInput = z.infer<typeof blogPostSchema>;
