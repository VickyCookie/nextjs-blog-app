import { promises as fs } from "fs";
import path from "path";
import { BlogPost } from "./types";

const POSTS_DIR = path.join(process.cwd(), "data", "posts");

// Ensure data/posts directory exists
async function ensurePostsDirectory() {
  try {
    await fs.mkdir(POSTS_DIR, { recursive: true });
  } catch (error) {
    console.error("Error creating posts directory:", error);
  }
}

// Read a single post by slug
export async function readPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    await ensurePostsDirectory();
    const filePath = path.join(POSTS_DIR, `${slug}.json`);
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading post ${slug}:`, error);
    return null;
  }
}

// Get all posts sorted by createdAt descending
export async function getAllPosts(): Promise<BlogPost[]> {
  try {
    await ensurePostsDirectory();
    const files = await fs.readdir(POSTS_DIR);
    const jsonFiles = files.filter((file) => file.endsWith(".json"));

    const posts = await Promise.all(
      jsonFiles.map(async (file) => {
        const filePath = path.join(POSTS_DIR, file);
        const data = await fs.readFile(filePath, "utf-8");
        return JSON.parse(data) as BlogPost;
      })
    );

    // Sort by createdAt in descending order
    return posts.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch (error) {
    console.error("Error reading all posts:", error);
    return [];
  }
}

// Check if a slug already exists
export async function slugExists(slug: string): Promise<boolean> {
  try {
    await ensurePostsDirectory();
    const filePath = path.join(POSTS_DIR, `${slug}.json`);
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

// Write a new post or update existing
export async function writePost(slug: string, data: BlogPost): Promise<void> {
  try {
    await ensurePostsDirectory();
    const filePath = path.join(POSTS_DIR, `${slug}.json`);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error(`Error writing post ${slug}:`, error);
    throw error;
  }
}

// Delete a post
export async function deletePost(slug: string): Promise<void> {
  try {
    await ensurePostsDirectory();
    const filePath = path.join(POSTS_DIR, `${slug}.json`);
    await fs.unlink(filePath);
  } catch (error) {
    console.error(`Error deleting post ${slug}:`, error);
    throw error;
  }
}

// Get posts with optional limit (for homepage)
export async function getPostsWithLimit(limit?: number): Promise<BlogPost[]> {
  const posts = await getAllPosts();
  if (limit) {
    return posts.slice(0, limit);
  }
  return posts;
}
