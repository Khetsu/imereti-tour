// იმერეთი ტური — Astro-ს პარამეტრები. სტატიკური საიტი: npm run build → dist/ (Cloudflare Pages)
import { defineConfig } from "astro/config";
import { existsSync, renameSync, readdirSync, rmdirSync } from "node:fs";
import sitemap from "./src/integrations/sitemap.ts";

// ადმინიდან გადმოწერილი schedule-config.js თუ ძველ ადგილას (js/) აიტვირთა, აწყობა მას სწორ ადგილას
// (public/js/) გადაიტანს, რომ ცვლილება არ დაიკარგოს. GitHub Actions ამ გადატანას თავად ინახავს.
if (existsSync("js/schedule-config.js")) {
  renameSync("js/schedule-config.js", "public/js/schedule-config.js");
  if (!readdirSync("js").length) rmdirSync("js");
  console.warn("! js/schedule-config.js → public/js/schedule-config.js");
}

export default defineConfig({
  site: "https://www.imeretitour.com",
  trailingSlash: "always",
  build: { format: "directory" },
  compressHTML: true, // HTML-ში ზედმეტი ჰარი არ იგზავნება (ტექსტს არ ცვლის)
  devToolbar: { enabled: false },
  integrations: [sitemap()],
});
