// Vite.config implementation. Owner: Majid.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "preview",
  base: "./",
  plugins: [react()],
  build: { outDir: "../dist/preview", emptyOutDir: true },
});
