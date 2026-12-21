// Vite.config implementation. Owner: Majid.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { execFileSync } from "node:child_process";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export default defineConfig(({ mode }) => {
  const repository = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const revision = mode === "public" ? execFileSync("git", ["rev-parse", "HEAD"], { cwd: repository, encoding: "utf8" }).trim() : "";
  return {
  base: "./",
  plugins: [
    {
      name: "public-lesson-media",
      enforce: "pre",
      load(id) {
        const file = id.split("?")[0];
        if (mode !== "public" || !/\.(mp3|wav)$/i.test(file)) return null;
        const path = relative(repository, file).replaceAll("\\", "/");
        if (path.startsWith("../") || isAbsolute(path)) return null;
        // Public audio is immutable at this source revision. Desktop builds keep local audio.
        const url = `https://raw.githubusercontent.com/malikmajid161/LearnAI/${revision}/${path.split("/").map(encodeURIComponent).join("/")}`;
        return `export default ${JSON.stringify(url)};`;
      },
    },
    react(),
  ],
  // One stylesheet keeps the cascade order identical when code is split.
  build: { assetsInlineLimit: 0, cssCodeSplit: false },
  };
});
