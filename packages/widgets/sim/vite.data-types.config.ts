import { defineConfig } from "vite";

export default defineConfig({
  root: "preview/data-types",
  base: "./",
  server: {
    host: "127.0.0.1",
    port: 5183,
    strictPort: true,
  },
});
