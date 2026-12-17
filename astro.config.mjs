// @ts-check
import { defineConfig, fontProviders } from "astro/config";

import react from "@astrojs/react";
import node from "@astrojs/node";

import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone"}),
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()],
  },

  server: {
    host: true,
  },

  fonts: [{
    provider: fontProviders.local(),
    name: "Audiowide",
    cssVariable: "--font-audiowide",
    options: {
      variants: [{
        src: ['./src/assets/fonts/Audiowide-Regular.ttf'],
        weight: 'normal',
        style: 'normal'
      }]
    }
  }]
});
