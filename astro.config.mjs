// იმერეთი ტური — Astro-ს პარამეტრები. სტატიკური საიტი: npm run build → dist/
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://www.imeretitour.com",
  trailingSlash: "always",
  build: { format: "directory" },
  compressHTML: false,
  devToolbar: { enabled: false },
});
