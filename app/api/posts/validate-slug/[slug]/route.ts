import { NextRequest, NextResponse } from "next/server";
import { slugExists } from "@/lib/fs-utils";
import { SlugValidationResponse } from "@/lib/types";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug: paramSlug } = await params;
    const slug = paramSlug.toLowerCase().trim();

    // Check format
    const isValidFormat = slugRegex.test(slug);

    if (!isValidFormat) {
      return NextResponse.json({
        valid: false,
        available: false,
        message: "Slug must contain only lowercase letters, numbers, and hyphens",
      } as SlugValidationResponse);
    }

    // Check availability
    const exists = await slugExists(slug);

    if (exists) {
      return NextResponse.json({
        valid: true,
        available: false,
        message: "Slug is already taken",
      } as SlugValidationResponse);
    }

    return NextResponse.json({
      valid: true,
      available: true,
      message: "Slug is available",
    } as SlugValidationResponse);
  } catch (error) {
    console.error("Error validating slug:", error);
    return NextResponse.json(
      { error: "Failed to validate slug" },
      { status: 500 }
    );
  }
}
