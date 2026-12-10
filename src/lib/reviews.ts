// მგზავრების შეფასებები სტატიკურ HTML-შიც, რომ საძიებოებმა და AI-მ JS-ის გარეშეც დაინახონ:
// ცხრილიდან დადასტურებული (Approved) + ადმინიდან დამატებული (CFG.reviews).
// იგივე სია და რიგი, რაც public/js/script.js-ის rvRender-ში. ცხრილი ერთხელ იკითხება მთელ აწყობაზე.
import { readFileSync } from "node:fs";
import { CFG } from "./schedule";
import { TX } from "./i18n";
import { esc, type Lang } from "./site";

interface Review { n: string; t: string; c?: string; s?: number }

async function sheetReviews(): Promise<Review[]> {
  // შესამოწმებლად: REVIEWS_FILE=გზა/reviews.json — ცხრილის ნაცვლად შენახული პასუხი
  if (process.env.REVIEWS_FILE) return (JSON.parse(readFileSync(process.env.REVIEWS_FILE, "utf8")).reviews || []).filter((r: Review) => r.n && r.t);
  if (!CFG.sheet) return [];
  try {
    const r = await fetch(CFG.sheet, { signal: AbortSignal.timeout(15000) });
    return ((await r.json()).reviews || []).filter((r: Review) => r.n && r.t);
  } catch (e) {
    console.warn("! reviews sheet:", (e as Error).message);
    return [];
  }
}

export const REVIEWS: Review[] = (await sheetReviews()).concat((CFG.reviews || []).map(r => ({ n: r.n, t: r.t, c: r.c, s: r.s || 5 })));

export const starsHtml = (x: unknown) => {
  const n = Math.max(1, Math.min(5, Math.round(+(x as number) || 5)));
  return `<span class="rstars" aria-label="${n}/5">${"★★★★★".slice(0, n)}<i>${"★★★★★".slice(n)}</i></span>`;
};
export const reviewsHtml = () => REVIEWS.map(r => `<blockquote>${starsHtml(r.s)}<p${/[ა-ჿ]/.test(r.t) ? ' lang="ka"' : ""}>${esc(r.t)}</p><cite>— ${esc(r.n)}${r.c ? ", " + esc(r.c) : ""}</cite></blockquote>`).join("");
export const reviewsAvg = (l: Lang) => {
  if (!REVIEWS.length) return "";
  const a = REVIEWS.reduce((s, r) => s + (+(r.s as number) || 5), 0) / REVIEWS.length;
  return `${starsHtml(a)} <b>${a.toFixed(1)}</b> · ${REVIEWS.length} ${esc(TX[l].rvn)}`;
};
