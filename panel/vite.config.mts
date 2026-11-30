import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: "/admin/",
  plugins: [react()],
  build: {
    outDir: fileURLToPath(new URL("../admin", import.meta.url)),
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    // En desarrollo, lo que no es del panel lo pide a netlify dev (puerto 8888)
    proxy: {
      "/api": "http://localhost:8888",
      "/CSS": "http://localhost:8888",
      "/ASSETS": "http://localhost:8888",
    },
  },
});
