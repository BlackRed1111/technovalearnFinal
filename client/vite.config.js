
import { defineConfig } from "vite";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true
      }
    }
  },

  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), "index.html"),
        redirect: resolve(process.cwd(), "redirect.html")
      }
    }
  }
});
