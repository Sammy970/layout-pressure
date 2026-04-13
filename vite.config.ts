import { defineConfig } from "vite";
import webExtension from "vite-plugin-web-extension";
import fs from "fs";
import path from "path";

function copyStaticAssets(): import("vite").Plugin {
  return {
    name: "copy-static-assets",
    closeBundle() {
      const srcIcons = path.resolve(__dirname, "src/icons");
      const destIcons = path.resolve(__dirname, "dist/icons");
      if (fs.existsSync(srcIcons)) {
        fs.mkdirSync(destIcons, { recursive: true });
        for (const file of fs.readdirSync(srcIcons)) {
          fs.copyFileSync(path.join(srcIcons, file), path.join(destIcons, file));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [
    webExtension({
      manifest: "src/manifest.json",
    }),
    copyStaticAssets(),
  ],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    minify: false,
    sourcemap: true,
  },
});
