// Vite.config implementation. Owner: Majid.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  base: "./",
  plugins: [react()],
  // One stylesheet keeps the cascade order identical when code is split.
  build: { assetsInlineLimit: 0, cssCodeSplit: false },
});
