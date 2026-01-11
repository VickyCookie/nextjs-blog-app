import { NextRequest, NextResponse } from "next/server";
import {
  getAllPosts,
  getPostsWithLimit,
  writePost,
  slugExists,
} from "@/lib/fs-utils";
import { BlogPost, blogPostSchema, PostsResponse } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = searchParams.get("limit");

    let posts;
    if (limit) {
      posts = await getPostsWithLimit(parseInt(limit));
    } else {
      posts = await getAllPosts();
    }

    return NextResponse.json({
      posts,
      total: posts.length,
    } as PostsResponse);
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    const validated = blogPostSchema.parse(body);

    // Check if slug already exists
    const exists = await slugExists(validated.slug);
    if (exists) {
      return NextResponse.json(
        { error: "Slug already exists" },
        { status: 409 }
      );
    }

    // Create new post
    const now = new Date().toISOString();
    const newPost: BlogPost = {
      ...validated,
      likes: 0,
      comments: [],
      createdAt: now,
      updatedAt: now,
    };

    // Write post to file
    await writePost(validated.slug, newPost);

    return NextResponse.json(newPost, { status: 201 });
  } catch (error: any) {
    console.error("Error creating post:", error);

    // Handle Zod validation errors
    if (error.name === "ZodError") {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: error.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}
