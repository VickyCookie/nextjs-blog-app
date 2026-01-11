"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Comment } from "@/lib/types";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { MessageCircle, Send } from "lucide-react";

interface CommentSectionProps {
  slug: string;
  initialComments: Comment[];
}

function getAvatarColor(name: string): string {
  const colors = [
    "bg-blue-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-indigo-500",
    "bg-cyan-500",
    "bg-teal-500",
    "bg-rose-500",
    "bg-amber-500",
  ];
  return colors[name.length % colors.length];
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function CommentSection({
  slug,
  initialComments,
}: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!author.trim() || !content.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/posts/${slug}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author, content }),
      });

      if (!response.ok) throw new Error("Failed to add comment");

      const newComment = await response.json();
      setComments([...comments, newComment]);
      setAuthor("");
      setContent("");
      toast.success("Comment added successfully!");
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to add comment");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 py-6 md:py-8">
      <div>
        {/* Header - Responsive */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-6 md:mb-8">
          <MessageCircle className="w-5 sm:w-6 h-5 sm:h-6 text-primary flex-shrink-0" />
          <h3 className="text-2xl sm:text-3xl font-bold">Comments</h3>
          <span className="text-xs sm:text-sm font-medium text-muted-foreground px-3 py-1 rounded-full bg-muted w-fit">
            {comments.length}
          </span>
        </div>

        {/* Comment Form - Responsive */}
        <Card className="p-4 sm:p-6 mb-8 md:mb-10 border-primary/10 bg-card">
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div className="space-y-1.5 sm:space-y-2">
              <label htmlFor="author" className="text-xs sm:text-sm font-medium">
                Your Name
              </label>
              <Input
                id="author"
                placeholder="Enter your name"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                disabled={isSubmitting}
                className="h-9 sm:h-10 text-sm transition-colors focus-visible:ring-primary"
              />
            </div>
            <div className="space-y-1.5 sm:space-y-2">
              <label htmlFor="content" className="text-xs sm:text-sm font-medium">
                Your Comment
              </label>
              <Textarea
                id="content"
                placeholder="Share your thoughts..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={isSubmitting}
                rows={3}
                className="resize-none text-sm transition-colors focus-visible:ring-primary"
              />
            </div>
            <div className="flex justify-end pt-1">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="gap-2 h-9 sm:h-10 text-sm"
                size="sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {isSubmitting ? "Posting..." : "Post Comment"}
                </span>
                <span className="sm:hidden">
                  {isSubmitting ? "..." : "Post"}
                </span>
              </Button>
            </div>
          </form>
        </Card>

        {/* Comments List - Responsive */}
        <div className="space-y-3 sm:space-y-4 md:space-y-5">
          {comments.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <MessageCircle className="w-10 sm:w-12 h-10 sm:h-12 text-muted-foreground/40 mx-auto mb-2 sm:mb-3" />
              <p className="text-sm sm:text-base text-muted-foreground font-medium mb-1">
                No comments yet
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Be the first to share your thoughts on this article!
              </p>
            </div>
          ) : (
            comments.map((comment) => (
              <Card
                key={comment.id}
                className="p-3 sm:p-4 md:p-6 border-l-4 border-l-primary/20 hover:border-l-primary/50 transition-colors hover:shadow-md"
              >
                <div className="flex gap-2 sm:gap-3 md:gap-4">
                  {/* Avatar - Responsive */}
                  <div
                    className={`flex-shrink-0 w-9 sm:w-10 md:w-12 h-9 sm:h-10 md:h-12 rounded-full ${getAvatarColor(comment.author)} flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-md`}
                  >
                    {getInitials(comment.author)}
                  </div>

                  {/* Comment Content - Responsive */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 mb-1 sm:mb-2">
                      <h4 className="font-semibold text-sm sm:text-base break-words">
                        {comment.author}
                      </h4>
                      <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                        <span className="inline-block w-1 h-1 rounded-full bg-muted-foreground/50" />
                        {formatDistanceToNow(new Date(comment.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-foreground/90 leading-relaxed whitespace-pre-wrap break-words">
                      {comment.content}
                    </p>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
