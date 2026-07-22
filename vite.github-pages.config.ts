import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const repositoryRoot = import.meta.dirname;
const pagesRoot = resolve(repositoryRoot, "github-pages");

export default defineConfig({
  root: pagesRoot,
  base: process.env.PAGES_BASE_PATH ?? "/LifeLens/",
  publicDir: false,
  resolve: { alias: { "@": repositoryRoot } },
  plugins: [react()],
  build: {
    outDir: resolve(repositoryRoot, "dist-pages"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        lobby: resolve(pagesRoot, "index.html"),
        game311: resolve(pagesRoot, "play/3-1-1/index.html"),
        game312: resolve(pagesRoot, "play/3-1-2/index.html"),
        game313: resolve(pagesRoot, "play/3-1-3/index.html"),
      },
    },
  },
});
