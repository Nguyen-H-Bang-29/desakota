import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    alias: {
      $lib: resolve(__dirname, "./src/lib"),
      $components: resolve(__dirname, "./src/components"),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
