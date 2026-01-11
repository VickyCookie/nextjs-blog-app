"use client";

import { BlockNoteSchema, defaultBlockSpecs, createCodeBlockSpec } from "@blocknote/core";
import "@blocknote/core/fonts/inter.css";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { createHighlighter } from "./shiki.bundle";

// Schema definition stays the same...
const schema = BlockNoteSchema.create({
  blockSpecs: {
    ...defaultBlockSpecs,
  },
}).extend({
  blockSpecs: {
    codeBlock: createCodeBlockSpec({
      indentLineWithTab: true,
      defaultLanguage: "typescript",
      supportedLanguages: {
        typescript: { name: "TypeScript", aliases: ["ts"] },
        javascript: { name: "JavaScript", aliases: ["js"] },
        vue: { name: "Vue" },
        python: { name: "Python", aliases: ["py"] },
        sql: { name: "SQL" },
        r: { name: "R" },
        json: { name: "JSON" },
        yaml: { name: "YAML" },
        html: { name: "HTML/Template" },
        css: { name: "CSS" },
      },
      createHighlighter: () =>
        createHighlighter({
          themes: ["dark-plus", "light-plus"],
          langs: [],
        }),
    }),
  },
});

interface EditorProps {
  onSave?: (json: string) => void;
  initialContent?: any;
}

// Validate and clean content for BlockNote
function validateAndCleanContent(content: any): any[] | undefined {
  if (!Array.isArray(content) || content.length === 0) {
    return undefined;
  }

  // List of supported block types in BlockNote's default schema
  const SUPPORTED_BLOCK_TYPES = [
    "paragraph",
    "heading",
    "bulletListItem",
    "numberedListItem",
    "codeBlock",
    "image",
    "quote",
  ];

  try {
    // Clean each block - remove extra fields and validate structure
    const cleaned = content
      .map((block: any) => {
        if (!block || !block.type) return null;

        // Filter out unsupported block types (like 'table')
        if (!SUPPORTED_BLOCK_TYPES.includes(block.type)) {
          console.warn(`Skipping unsupported block type: ${block.type}`);
          return null;
        }

        // Only keep necessary fields for BlockNote
        const cleanBlock: any = {
          type: block.type,
        };

        // Add props if they exist, but clean them carefully
        if (block.props && typeof block.props === "object" && !Array.isArray(block.props)) {
          const safeProps: any = {};
          const allowedProps = [
            "level",
            "language",
            "url",
            "caption",
            "backgroundColor",
            "textColor",
            "textAlignment",
            "isToggleable",
          ];

          Object.keys(block.props).forEach((key) => {
            if (allowedProps.includes(key)) {
              const val = block.props[key];
              // Only include if value is valid (string, number, boolean, or null)
              if (
                typeof val === "string" ||
                typeof val === "number" ||
                typeof val === "boolean" ||
                val === null
              ) {
                safeProps[key] = val;
              }
            }
          });

          if (Object.keys(safeProps).length > 0) {
            cleanBlock.props = safeProps;
          }
        }

        // Add content if it exists and is a valid array
        if (Array.isArray(block.content) && block.content.length > 0) {
          const contentItems = block.content
            .map((item: any) => {
              if (!item || typeof item !== "object" || Array.isArray(item)) {
                return null;
              }

              const cleanItem: any = {
                type: item.type || "text",
                text: typeof item.text === "string" ? item.text : "",
              };

              // Only add styles if it's a valid object
              if (item.styles && typeof item.styles === "object" && !Array.isArray(item.styles)) {
                cleanItem.styles = item.styles;
              } else {
                cleanItem.styles = {};
              }

              return cleanItem;
            })
            .filter(Boolean);

          if (contentItems.length > 0) {
            cleanBlock.content = contentItems;
          }
        }

        // Only return block if it has either content or is a heading/special block
        return Object.keys(cleanBlock).length > 1 ? cleanBlock : null;
      })
      .filter(Boolean);

    return cleaned.length > 0 ? cleaned : undefined;
  } catch (error) {
    console.error("Error validating content:", error);
    return undefined;
  }
}

export default function Editor({ onSave, initialContent }: EditorProps) {
  // Validate and clean initial content
  let cleanContent = validateAndCleanContent(initialContent);

  // If validation returned undefined or failed, don't pass it
  const editorContent = cleanContent || undefined;

  // Create editor with validated initial content
  const editor = useCreateBlockNote({
    schema,
    initialContent: editorContent,
  });

  // Handle changes via BlockNoteView's onChange prop
  const handleChange = () => {
    if (onSave) {
      onSave(JSON.stringify(editor.document, null, 2));
    }
  };

  return (
    <BlockNoteView
      editor={editor}
      theme="light"
      onChange={handleChange}
    />
  );
}