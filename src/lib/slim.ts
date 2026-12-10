// თითო გვერდზე მხოლოდ საკუთარი შიგთავსი (Google-ისთვის): სხვა გვერდების ბლოკებიდან რჩება ცარიელი
// „ნაკვალევი“ — მხოლოდ ის id-ები, რომლებსაც ბრაუზერის კოდი იყენებს ($("…")), რომ კოდი არ გაფუჭდეს.
import { JSIDS } from "./i18n";
import { text } from "./files";

const VOID = new Set(["input", "img", "br", "hr", "source", "meta", "link"]);

export function stubs(block: string): string {
  const out: string[] = [];
  for (const m of block.matchAll(/<([a-z0-9]+)\b[^>]*\sid="([A-Za-z0-9-]+)"[^>]*>/g)) {
    if (!JSIDS.has(m[2])) continue;
    const open = m[0].replace(/\sdata-i="[^"]*"/g, "");
    out.push(VOID.has(m[1]) ? open : open + "</" + m[1] + ">");
  }
  return out.join("");
}

// შიდა გვერდის ზედა ფოტო (--ph) public/css/fx.css-დან: body[data-page…] წესებიდან ბოლო შესაბამისი იგებს,
// როგორც ბრაუზერში. ტელეფონზე ამ ფოტოს წინასწარ ვტვირთავთ (preload), რომ გვერდი სწრაფად გამოჩნდეს.
const PH_RULES = [...text("public/css/fx.css").matchAll(/(?:^|})\s*((?:body(?:\[data-page[^\]]*\])?\s*,?\s*)+)\{[^}]*--ph:url\(\.\.\/([^)]+)\)/g)]
  .map(m => ({ sels: m[1].split(",").map(s => s.trim()).filter(Boolean), img: m[2] }));
if (!PH_RULES.length) throw new Error("fx.css: --ph წესები ვერ მოიძებნა");

export function phOf(pg: string): string | null {
  let img: string | null = null, best = -1;
  for (const r of PH_RULES) for (const s of r.sels) {
    const a = s.match(/^body\[data-page([\^$]?)="([^"]*)"\]$/);
    const ok = !a ? s === "body" : a[1] === "^" ? pg.startsWith(a[2]) : a[1] === "$" ? pg.endsWith(a[2]) : pg === a[2];
    if (ok && (a ? 1 : 0) >= best) { best = a ? 1 : 0; img = r.img; }
  }
  return img;
}
