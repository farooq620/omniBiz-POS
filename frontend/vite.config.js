import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/icon.svg", "icons/icon-192.png", "images/**/*"],
      devOptions: {
        enabled: true,
      },
      manifest: {
        name: "OmniBiz POS",
        short_name: "OmniBiz",
        description: "Billing, inventory and business management",
        theme_color: "#0E4D45",
        background_color: "#F8FAFC",
        display: "standalone",
        scope: "/",
        start_url: "/app",
        icons: [
          { src: "icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,ico,webp}"],
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/api/],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  server: { port: 5173 },
});