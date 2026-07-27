// @ts-check
import { defineConfig, fontProviders } from "astro/config";

import react from "@astrojs/react";

import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()],
  },

  server: {
    host: true,
  },

  fonts: [{
    provider: fontProviders.local(),
    name: "Nasalization",
    cssVariable: "--font-nasalization",
    options: {
      variants: [{
        src: ['./src/assets/fonts/nasalization-rg.woff2'],
        weight: 'normal',
        style: 'normal'
      }]
    }
  }]
});
