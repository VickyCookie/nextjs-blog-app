import { NextRequest, NextResponse } from "next/server";
import { readPostBySlug, writePost } from "@/lib/fs-utils";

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

    // Increment likes
    post.likes += 1;
    post.updatedAt = new Date().toISOString();

    // Write updated post
    await writePost(slug, post);

    return NextResponse.json({ likes: post.likes });
  } catch (error) {
    console.error("Error updating likes:", error);
    return NextResponse.json(
      { error: "Failed to update likes" },
      { status: 500 }
    );
  }
}
