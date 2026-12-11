import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The interactive CV is served at /eljose/ and the classic CV at /eljose/classic/.
export default defineConfig({
  base: "/eljose/",
  plugins: [react()],
  build: {
    outDir: "../site",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        classic: resolve(__dirname, "classic/index.html"),
      },
    },
  },
});
