import { defineConfig } from "vite-plus";
import { SITE } from "./src/projects";
import { page } from "./src/render";

export default defineConfig({
  plugins: [
    {
      // Writes the whole page into index.html at build time, so it needs no JavaScript to read.
      name: "prerender",
      transformIndexHtml: {
        order: "pre",
        handler: (html: string) =>
          html
            .replaceAll("%TITLE%", SITE.title)
            .replaceAll("%DESCRIPTION%", SITE.description)
            .replaceAll("%URL%", SITE.url)
            .replace("<!--page-->", page),
      },
    },
  ],
  // Keeps every asset a real file, so the CSP needs no data: exceptions.
  build: { assetsInlineLimit: 0 },
  lint: { ignorePatterns: ["dist/**"], options: { typeAware: true, typeCheck: true } },
  fmt: { ignorePatterns: ["dist/**", "**/*.md"], printWidth: 100 },
});
