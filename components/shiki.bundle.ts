/* Generate by @shikijs/codegen */
import type {
  DynamicImportLanguageRegistration,
  DynamicImportThemeRegistration,
  HighlighterGeneric,
} from "@shikijs/types";
import { createdBundledHighlighter } from "@shikijs/core";
import { createJavaScriptRegexEngine } from "@shikijs/engine-javascript";

// 1. Add new language IDs to the type definition
type BundledLanguage = 
  | "typescript" | "ts" | "javascript" | "js" | "vue" 
  | "python" | "py" | "sql" | "r" | "json" | "yaml" | "html" | "css";

type BundledTheme = "light-plus" | "dark-plus";
type Highlighter = HighlighterGeneric<BundledLanguage, BundledTheme>;

// 2. Register the dynamic imports for the new languages
const bundledLanguages = {
  // Existing
  typescript: () => import("@shikijs/langs-precompiled/typescript"),
  ts: () => import("@shikijs/langs-precompiled/typescript"),
  javascript: () => import("@shikijs/langs-precompiled/javascript"),
  js: () => import("@shikijs/langs-precompiled/javascript"),
  vue: () => import("@shikijs/langs-precompiled/vue"),
  
  // New: AI & Backend
  python: () => import("@shikijs/langs-precompiled/python"),
  py: () => import("@shikijs/langs-precompiled/python"), // Alias
  sql: () => import("@shikijs/langs-precompiled/sql"),   // Databases
  r: () => import("@shikijs/langs-precompiled/r"),       // Data Science
  
  // New: Config & Web (Crucial for Django/Flask templates)
  json: () => import("@shikijs/langs-precompiled/json"),
  yaml: () => import("@shikijs/langs-precompiled/yaml"),
  html: () => import("@shikijs/langs-precompiled/html"), // Covers standard templates
  css: () => import("@shikijs/langs-precompiled/css"),
} as Record<BundledLanguage, DynamicImportLanguageRegistration>;

const bundledThemes = {
  "light-plus": () => import("@shikijs/themes/light-plus"),
  "dark-plus": () => import("@shikijs/themes/dark-plus"),
} as Record<BundledTheme, DynamicImportThemeRegistration>;

const createHighlighter = /* @__PURE__ */ createdBundledHighlighter<
  BundledLanguage,
  BundledTheme
>({
  langs: bundledLanguages,
  themes: bundledThemes,
  engine: () => createJavaScriptRegexEngine(),
});

export { createHighlighter };
export type { BundledLanguage, BundledTheme, Highlighter };