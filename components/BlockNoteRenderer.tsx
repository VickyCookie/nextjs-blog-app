"use client";

import React from "react";
import hljs from "highlight.js";
import "highlight.js/styles/atom-one-dark.css";

interface BlockNoteRendererProps {
  content: any;
}

// Helper function to render text content with styles (bold, code, etc.)
function renderStyledText(contentArray: any[]): React.ReactNode {
  if (!Array.isArray(contentArray)) {
    return null;
  }

  return contentArray.map((item: any, idx: number) => {
    if (!item || typeof item.text !== "string") {
      return null;
    }

    const text = item.text;
    const styles = item.styles || {};

    // Apply text styles
    let element: React.ReactNode = text;

    if (styles.bold) {
      element = <strong key={`${idx}-bold`}>{element}</strong>;
    }

    if (styles.italic) {
      element = <em key={`${idx}-italic`}>{element}</em>;
    }

    if (styles.code) {
      element = (
        <code key={`${idx}-code`} className="bg-gray-200 dark:bg-gray-700 px-1 py-0.5 rounded font-mono text-sm">
          {element}
        </code>
      );
    }

    return <React.Fragment key={idx}>{element}</React.Fragment>;
  });
}

export function BlockNoteRenderer({ content }: BlockNoteRendererProps) {
  if (!Array.isArray(content)) return null;

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none w-full space-y-4">
      {content.map((block: any) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </div>
  );
}

function BlockRenderer({ block }: { block: any }) {
  // Safely extract text from block content
  const text = Array.isArray(block.content)
    ? block.content.map((c: any) => c?.text || "").join("")
    : "";

  // Skip rendering if block has no type
  if (!block.type) return null;

  // Handle table blocks
  if (block.type === "table") {
    const tableContent = block.content;
    if (!tableContent || !Array.isArray(tableContent.rows)) {
      return null;
    }

    const headerRows = tableContent.headerRows || 0;

    return (
      <div className="overflow-x-auto w-full my-4">
        <table className="w-full border-collapse border border-gray-300 dark:border-gray-600">
          <tbody>
            {tableContent.rows.map((row: any, rowIdx: number) => {
              const isHeaderRow = rowIdx < headerRows;
              return (
                <tr key={`row-${rowIdx}`} className={isHeaderRow ? "bg-gray-100 dark:bg-gray-800" : ""}>
                  {Array.isArray(row.cells) &&
                    row.cells.map((cell: any, cellIdx: number) => {
                      const CellTag = isHeaderRow ? "th" : "td";
                      const cellProps = cell.props || {};

                      return (
                        <CellTag
                          key={`cell-${rowIdx}-${cellIdx}`}
                          className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left"
                          colSpan={cellProps.colspan || 1}
                          rowSpan={cellProps.rowspan || 1}
                          style={{
                            textAlign: (cellProps.textAlignment || "left") as any,
                          }}
                        >
                          {Array.isArray(cell.content) ? renderStyledText(cell.content) : ""}
                        </CellTag>
                      );
                    })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  switch (block.type) {
    case "heading":
      const level = block.props?.level || 1;
      const HeadingTag = `h${level}` as keyof React.JSX.IntrinsicElements;
      return (
        <HeadingTag
          id={block.id}
          className={`font-bold ${level === 1 ? "text-3xl" : level === 2 ? "text-2xl" : "text-xl"}`}
        >
          {text}
        </HeadingTag>
      );

    case "paragraph":
      // Skip empty paragraphs
      if (!text.trim()) return null;
      return <p className="text-base leading-relaxed">{text}</p>;

    case "bulletListItem":
      // Skip empty list items
      if (!text.trim()) return null;
      return (
        <li className="list-disc list-inside text-base">
          {text}
        </li>
      );

    case "numberedListItem":
      // Skip empty list items
      if (!text.trim()) return null;
      return (
        <li className="list-decimal list-inside text-base">
          {text}
        </li>
      );

    case "codeBlock":
      const code = text;
      const language = block.props?.language || "typescript";

      let highlightedCode = code;
      try {
        if (hljs.getLanguage(language)) {
          highlightedCode = hljs.highlight(code, { language }).value;
        } else {
          highlightedCode = hljs.highlightAuto(code).value;
        }
      } catch (error) {
        console.error(`Error highlighting code for language ${language}:`, error);
        highlightedCode = code;
      }

      return (
        <div className="relative group">
          <div className="absolute top-0 right-0 px-3 py-1 text-xs font-medium text-gray-400 bg-slate-800 rounded-bl-lg">
            {language}
          </div>
          <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm leading-6">
            <code
              dangerouslySetInnerHTML={{ __html: highlightedCode }}
              className="hljs"
            />
          </pre>
        </div>
      );

    case "image":
      return (
        <img
          src={block.props?.url}
          alt={block.props?.caption || "image"}
          className="max-w-full h-auto rounded-lg"
        />
      );

    default:
      return null;
  }
}
