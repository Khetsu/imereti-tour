// sitemap.xml აწყობის ბოლოს: ყველა გვერდი სამ ენაზე, თარგმანების კავშირით (hreflang).
// lastmod = დღე, როცა გვერდის შიგთავსი ბოლოს შეიცვალა. ამისთვის src/data/lastmod.json ინახავს
// თითო გვერდის „ანაბეჭდს“ (hash) და თარიღს; GitHub Actions ამ ფაილს ყოველ ღამით ანახლებს.
import type { AstroIntegration } from "astro";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { allPages } from "../lib/paths";
import { LANGS, SITE, lp } from "../lib/site";
import { TODAY } from "../lib/files";

const LASTMOD = join(process.cwd(), "src/data/lastmod.json");
type Lastmod = Record<string, { d: string; h: string }>;

export default function sitemap(): AstroIntegration {
  return {
    name: "imereti-sitemap",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const was: Lastmod = existsSync(LASTMOD) ? JSON.parse(readFileSync(LASTMOD, "utf8")) : {};
        const now: Lastmod = {};
        let changed = 0;
        const rows = allPages().map(e => {
          const file = join(out, lp(e.l), e.pth, "index.html");
          // ფაილების ვერსია (?v=…) არ ითვლება: css/js-ის ცვლილება გვერდის შიგთავსს არ ცვლის
          const html = readFileSync(file, "utf8");
          const h = createHash("sha1").update(html.replace(/\?v=[\w-]+/g, "")).digest("hex").slice(0, 12);
          /* გვერდზე ნაჩვენები ფოტოები (<img src=…images/real/…>): Google-ის და Bing-ის სურათების ძებნისთვის */
          const imgs = [...new Set([...html.matchAll(/<img[^>]*\ssrc="[^"]*images\/real\/([a-z0-9-]+)\.webp"/g)].map(m => m[1]))].slice(0, 10);
          const old = was[e.url];
          const d = old && (old.h === h || !old.h) ? old.d : TODAY;
          if (d === TODAY && old?.d !== TODAY) changed++;
          now[e.url] = { d, h };
          return `  <url><loc>${e.url}</loc><lastmod>${d}</lastmod><priority>${e.priority}</priority>` +
            LANGS.map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${SITE + lp(x) + e.pth}"/>`).join("") +
            imgs.map(n => `<image:image><image:loc>${SITE}images/real/${n}.webp</image:loc></image:image>`).join("") + "</url>";
        });
        writeFileSync(join(out, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + rows.join("\n") + "\n</urlset>\n");
        // შესამოწმებელი აწყობა (BUILD_NOW) ნამდვილ თარიღებს არ ცვლის
        if (!process.env.BUILD_NOW) writeFileSync(LASTMOD, JSON.stringify(now, null, 1) + "\n");
        logger.info(`sitemap.xml: ${rows.length} URLs, ${changed} changed today`);
      }
    }
  };
}
