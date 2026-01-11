"use client";

import { useState, useMemo } from "react";
import { BlogCard } from "@/components/BlogCard";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BlogPost } from "@/lib/types";
import { Search, X } from "lucide-react";

interface PostsGridProps {
  posts: BlogPost[];
}

type SortOption = "newest" | "oldest" | "popular" | "most-commented";

export function PostsGrid({ posts }: PostsGridProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedAuthors, setSelectedAuthors] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  // Get all unique tags and authors
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    posts.forEach((post) => {
      post.tags.forEach((tag) => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [posts]);

  const allAuthors = useMemo(() => {
    const authors = new Set<string>();
    posts.forEach((post) => {
      authors.add(post.author);
    });
    return Array.from(authors).sort();
  }, [posts]);

  // Filter and sort posts
  const filteredPosts = useMemo(() => {
    let filtered = posts.filter((post) => {
      // Search filter
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        post.title.toLowerCase().includes(query) ||
        post.description.toLowerCase().includes(query) ||
        post.author.toLowerCase().includes(query);

      if (!matchesSearch) return false;

      // Tag filter
      if (selectedTags.length > 0) {
        const hasTag = selectedTags.some((tag) => post.tags.includes(tag));
        if (!hasTag) return false;
      }

      // Author filter
      if (selectedAuthors.length > 0) {
        if (!selectedAuthors.includes(post.author)) return false;
      }

      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "popular":
          return b.likes - a.likes;
        case "most-commented":
          return b.comments.length - a.comments.length;
        default:
          return 0;
      }
    });

    return filtered;
  }, [posts, searchQuery, selectedTags, selectedAuthors, sortBy]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleAuthor = (author: string) => {
    setSelectedAuthors((prev) =>
      prev.includes(author)
        ? prev.filter((a) => a !== author)
        : [...prev, author]
    );
  };

  const hasActiveFilters =
    searchQuery || selectedTags.length > 0 || selectedAuthors.length > 0;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTags([]);
    setSelectedAuthors([]);
    setSortBy("newest");
  };

  return (
    <div className="space-y-8">
      {/* Filters Section */}
      <div className="bg-gradient-to-br from-card to-card/95 border border-primary/10 rounded-xl p-6 space-y-6 shadow-sm">
        {/* Search Bar */}
        <div>
          <label className="text-sm font-medium mb-2 block">Search</label>
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by title, description, or author..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Sort Options */}
        <div>
          <label className="text-sm font-medium mb-2 block">Sort By</label>
          <div className="flex gap-2 flex-wrap">
            {[
              { value: "newest" as SortOption, label: "Newest" },
              { value: "oldest" as SortOption, label: "Oldest" },
              { value: "popular" as SortOption, label: "Popular" },
              { value: "most-commented" as SortOption, label: "Most Commented" },
            ].map((option) => (
              <Button
                key={option.value}
                variant={sortBy === option.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSortBy(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Tag Filters */}
        {allTags.length > 0 && (
          <div>
            <label className="text-sm font-medium mb-2 block">Tags</label>
            <div className="flex gap-2 flex-wrap">
              {allTags.map((tag) => (
                <Badge
                  key={tag}
                  variant={selectedTags.includes(tag) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Author Filters */}
        {allAuthors.length > 0 && (
          <div>
            <label className="text-sm font-medium mb-2 block">Authors</label>
            <div className="flex gap-2 flex-wrap">
              {allAuthors.map((author) => (
                <Badge
                  key={author}
                  variant={selectedAuthors.includes(author) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleAuthor(author)}
                >
                  {author}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Clear Filters */}
        {hasActiveFilters && (
          <div className="flex justify-between items-center pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              Showing {filteredPosts.length} of {posts.length} posts
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="gap-1"
            >
              <X className="w-4 h-4" />
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {/* Posts Grid */}
      {filteredPosts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg mb-4">
            No posts found matching your criteria.
          </p>
          {hasActiveFilters && (
            <Button onClick={clearFilters} variant="outline">
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  {hasActiveFilters ? "Filtered Results" : "All Blog Posts"}
                </h2>
                {hasActiveFilters && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Found {filteredPosts.length} of {posts.length} articles
                  </p>
                )}
              </div>
              <span className="text-xs font-medium text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
                {filteredPosts.length} result{filteredPosts.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>

          {/* Grid with better spacing */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-max">
            {filteredPosts.map((post) => (
              <div key={post.slug} className="h-full">
                <BlogCard post={post} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
