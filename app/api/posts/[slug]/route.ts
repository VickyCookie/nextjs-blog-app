import { NextRequest, NextResponse } from "next/server";
import {
  readPostBySlug,
  writePost,
  deletePost,
} from "@/lib/fs-utils";
import { blogPostSchema, BlogPost } from "@/lib/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const post = await readPostBySlug(slug);

    if (!post) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error("Error fetching post:", error);
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const existingPost = await readPostBySlug(slug);

    if (!existingPost) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    const body = await request.json();

    // Validate the update
    const validated = blogPostSchema.parse(body);

    // Prevent slug changes
    if (validated.slug !== slug) {
      return NextResponse.json(
        { error: "Cannot change slug. Please delete and create a new post." },
        { status: 400 }
      );
    }

    // Update post preserving createdAt
    const updatedPost: BlogPost = {
      ...validated,
      likes: existingPost.likes,
      comments: existingPost.comments,
      createdAt: existingPost.createdAt,
      updatedAt: new Date().toISOString(),
    };

    await writePost(slug, updatedPost);

    return NextResponse.json(updatedPost);
  } catch (error: any) {
    console.error("Error updating post:", error);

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
      { error: "Failed to update post" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const post = await readPostBySlug(slug);

    if (!post) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    await deletePost(slug);

    return NextResponse.json(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting post:", error);
    return NextResponse.json(
      { error: "Failed to delete post" },
      { status: 500 }
    );
  }
}
