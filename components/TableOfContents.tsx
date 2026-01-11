"use client";

import { useEffect, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bookmark } from "lucide-react";

interface TOCItem {
  id: string;
  level: number;
  text: string;
}

interface TableOfContentsProps {
  content: any;
}

export function TableOfContents({ content }: TableOfContentsProps) {
  const [headings, setHeadings] = useState<TOCItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  // Extract headings from BlockNote content
  useEffect(() => {
    if (Array.isArray(content)) {
      const extracted = content
        .filter((block: any) => block.type === "heading")
        .map((block: any) => ({
          id: block.id,
          level: block.props?.level || 1,
          text: block.content?.[0]?.text || "",
        }));
      setHeadings(extracted);
      if (extracted.length > 0) {
        setActiveId(extracted[0].id);
      }
    }
  }, [content]);

  // IntersectionObserver for scroll detection
  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((entry) => entry.isIntersecting);
        if (visibleEntries.length === 0) return;

        // Find the topmost visible heading
        const topmost = visibleEntries.reduce((prev, curr) => {
          return curr.boundingClientRect.top < prev.boundingClientRect.top
            ? curr
            : prev;
        });

        setActiveId(topmost.target.id);
      },
      {
        rootMargin: "-80px 0px -70% 0px",
        threshold: 0,
      }
    );

    // Observe all headings
    headings.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [headings]);

  // Handle link click
  const handleLinkClick = (headingId: string) => {
    const element = document.getElementById(headingId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setActiveId(headingId);
    }
  };

  if (headings.length === 0) return null;

  return (
    <div className="hidden lg:block sticky top-20 h-fit">
      <ScrollArea className="h-[calc(100vh-100px)] bg-gradient-to-b from-card to-card/50 border border-primary/20 rounded-xl p-0 shadow-lg">
        <div className="p-4 space-y-4">
          {/* Header */}
          <div className="flex items-center gap-2 pb-3 border-b border-primary/10">
            <div className="p-2 rounded-lg bg-primary/10">
              <Bookmark className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-xs font-semibold text-primary uppercase tracking-widest">
                On This Page
              </p>
              <p className="text-xs text-muted-foreground">Quick navigation</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1 space-y-0">
            {headings.map((heading) => (
              <button
                key={heading.id}
                onClick={() => handleLinkClick(heading.id)}
                className={`text-sm py-2.5 px-3 rounded-lg transition-all duration-200 text-left w-full ${
                  activeId === heading.id
                    ? "text-primary font-semibold bg-primary/15 border-l-2 border-primary pl-2.5"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                }`}
                style={{
                  paddingLeft: activeId === heading.id
                    ? `${(heading.level - 1) * 12 + 8}px`
                    : `${(heading.level - 1) * 12 + 12}px`,
                }}
              >
                <span className="line-clamp-2">{heading.text}</span>
              </button>
            ))}
          </nav>
        </div>
      </ScrollArea>
    </div>
  );
}
