import path from "node:path";
import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import sassDts from "vite-plugin-sass-dts";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const pwaThemeColor = "hsl(240 6% 3%)";
const pwaBackgroundColor = "hsl(240 6% 3%)";

const appBase = process.env.VITE_BASE ?? "/";

export default defineConfig({
  base: appBase,
  resolve: {
    alias: {
      "@shared/data": path.join(projectRoot, "src/shared/data/index.ts"),
      "@shared/services": path.join(projectRoot, "src/shared/services/index.ts"),
      "@shared/shell": path.join(projectRoot, "src/shared/shell/index.ts"),
      "@features": path.join(projectRoot, "src/features/index.tsx"),
      "@tests/support": path.join(projectRoot, "src/tests/support/index.ts"),
    },
  },
  css: {
    modules: {
      localsConvention: "camelCaseOnly",
    },
  },
  server: {
    host: true,
  },
  plugins: [
    react(),
    sassDts({
      enabledMode: ["development", "production"],
    }),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.png", "apple-touch-icon.png"],
      devOptions: {
        enabled: process.env.VITE_PWA_DEV !== "false",
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
      },
      manifest: {
        id: appBase,
        name: "Treadmill Tracker",
        short_name: "Treadmill",
        prefer_related_applications: false,
        description:
          "Run structured treadmill workouts with timers and session stats.",
        theme_color: pwaThemeColor,
        background_color: pwaBackgroundColor,
        display: "standalone",
        scope: appBase,
        start_url: appBase,
        orientation: "portrait",
        icons: [
          {
            src: "favicon.png",
            sizes: "32x32",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
});