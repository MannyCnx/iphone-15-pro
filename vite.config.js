import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  // Served from https://mannycnx.github.io/iphone-15-pro/
  base: "/iphone-15-pro/",
  plugins: [react()],
  assetsInclude: ["**/*.glb"],
  server: {
    port: 3000,
  },
  build: {
    // Don't publish source maps on the public site.
    sourcemap: false,
  },
});
