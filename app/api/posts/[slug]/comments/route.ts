import { NextRequest, NextResponse } from "next/server";
import { readPostBySlug, writePost } from "@/lib/fs-utils";
import { Comment } from "@/lib/types";
import { randomUUID } from "crypto";

export async function POST(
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

    const body = await request.json();
    const { author, content } = body;

    // Validate input
    if (!author || !content) {
      return NextResponse.json(
        { error: "Author and content are required" },
        { status: 400 }
      );
    }

    // Create new comment
    const newComment: Comment = {
      id: randomUUID(),
      author,
      content,
      createdAt: new Date().toISOString(),
    };

    // Add comment to post
    post.comments.push(newComment);
    post.updatedAt = new Date().toISOString();

    // Write updated post
    await writePost(slug, post);

    return NextResponse.json(newComment, { status: 201 });
  } catch (error) {
    console.error("Error adding comment:", error);
    return NextResponse.json(
      { error: "Failed to add comment" },
      { status: 500 }
    );
  }
}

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

    return NextResponse.json({ comments: post.comments });
  } catch (error) {
    console.error("Error fetching comments:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}
