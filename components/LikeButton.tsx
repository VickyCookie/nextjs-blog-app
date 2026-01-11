"use client";

import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface LikeButtonProps {
  slug: string;
  initialLikes: number;
}

export function LikeButton({ slug, initialLikes }: LikeButtonProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if user already liked this post
  useEffect(() => {
    const likedPosts = JSON.parse(
      localStorage.getItem("likedPosts") || "{}"
    );
    setIsLiked(likedPosts[slug] || false);
  }, [slug]);

  const handleLike = async () => {
    if (isLiked) {
      toast.info("You already liked this post");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/posts/${slug}/like`, {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to like post");

      const data = await response.json();
      setLikes(data.likes);
      setIsLiked(true);

      // Store in localStorage
      const likedPosts = JSON.parse(
        localStorage.getItem("likedPosts") || "{}"
      );
      likedPosts[slug] = true;
      localStorage.setItem("likedPosts", JSON.stringify(likedPosts));

      toast.success("Thanks for the like!");
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to like post");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant={isLiked ? "default" : "outline"}
      size="sm"
      onClick={handleLike}
      disabled={isLoading || isLiked}
      className="flex items-center gap-2"
    >
      <Heart
        className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`}
      />
      <span>{likes}</span>
    </Button>
  );
}
