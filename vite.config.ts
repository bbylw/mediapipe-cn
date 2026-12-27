import { defineConfig } from "vite-plus";

export default defineConfig({
  base: "/mediapipe-cn/",
  build: {
    target: "es2022",
    assetsInlineLimit: 4096,
  },
});
