import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Served at https://ejmz216.github.io/eljose/v2/ next to the current site.
export default defineConfig({
  base: "/eljose/v2/",
  plugins: [react()],
  build: {
    outDir: "../build/v2",
    emptyOutDir: true,
  },
});
