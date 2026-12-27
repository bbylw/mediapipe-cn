import { defineConfig } from "vite-plus";

export default defineConfig({
  base: "/",
  build: {
    target: "es2022",
    assetsInlineLimit: 4096,
  },
});
