// Vite's import.meta.glob: every module a pattern matches, by its path (features/project/example-projects.ts).
interface ImportMeta {
  glob<T>(pattern: string | string[], options: {eager: true; import: "default"}): Record<string, T>;
}
