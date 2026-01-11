"use client";

import { BlogPost } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, Heart, MessageCircle, Clock, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface BlogCardProps {
  post: BlogPost;
  showActions?: boolean;
  onEdit?: (slug: string) => void;
  onDelete?: (slug: string) => void;
}

export function BlogCard({
  post,
  showActions = false,
  onEdit,
  onDelete,
}: BlogCardProps) {
  return (
    <Link href={`/blog/${post.slug}`}>
      <Card className="h-full overflow-hidden flex flex-col hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1 border-0 bg-gradient-to-br from-card to-card/95">
        {/* Image Container - Fixed height */}
        <div className="relative w-full h-56 overflow-hidden bg-muted">
          <Image
            src={post.thumbnailImage}
            alt={post.title}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-300"
            priority={false}
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

          {/* Primary tag badge */}
          {post.tags.length > 0 && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-primary/90 backdrop-blur-sm">{post.tags[0]}</Badge>
            </div>
          )}
        </div>

        {/* Content */}
        <CardHeader className="pb-3 pt-4">
          {/* Metadata Row */}
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
            <div className="flex items-center gap-1">
              <User className="w-3 h-3" />
              <span className="font-medium">{post.author}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
            </div>
          </div>

          {/* Title */}
          <h3 className="font-bold text-base leading-tight line-clamp-2 group-hover:text-primary transition-colors">
            {post.title}
          </h3>
        </CardHeader>

        <CardContent className="pb-4 flex-grow">
          {/* Description */}
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4">
            {post.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 2).map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs font-medium px-2 py-0.5 bg-secondary/60"
              >
                {tag}
              </Badge>
            ))}
            {post.tags.length > 2 && (
              <Badge
                variant="outline"
                className="text-xs font-medium px-2 py-0.5"
              >
                +{post.tags.length - 2}
              </Badge>
            )}
          </div>
        </CardContent>

        {/* Admin Actions or Engagement Stats */}
        {showActions ? (
          <CardFooter className="flex gap-2 border-t pt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                onEdit?.(post.slug);
              }}
              className="flex items-center gap-1.5 flex-1 h-8"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span className="text-xs">Edit</span>
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                onDelete?.(post.slug);
              }}
              className="flex items-center gap-1.5 flex-1 h-8"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="text-xs">Delete</span>
            </Button>
          </CardFooter>
        ) : (
          <CardFooter className="flex items-center justify-between border-t pt-3">
            {/* Engagement Stats */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1 hover:text-primary transition-colors">
                <Heart className="w-4 h-4" />
                <span className="font-medium">{post.likes}</span>
              </div>
              <div className="flex items-center gap-1 hover:text-primary transition-colors">
                <MessageCircle className="w-4 h-4" />
                <span className="font-medium">{post.comments.length}</span>
              </div>
            </div>

            {/* Read more indicator */}
            <span className="text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
              Read →
            </span>
          </CardFooter>
        )}
      </Card>
    </Link>
  );
}
