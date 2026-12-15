// განრიგი: დღეები, დრო, ფასი (public/js/schedule-config.js — ადმინ-პანელიდან იცვლება)
// და უახლოესი გასვლების თარიღები ქალაქების გვერდებისთვის.
import { text, NOW } from "./files";
import { WK_KA } from "./i18n";
import type { Lang } from "./site";

export interface Schedule {
  days: { ge: number[]; ru: number[] };
  ruTime: string;
  stops: string[];
  cancel?: string[];
  add?: { k: "ge" | "ru"; date: string; time?: string }[];
  cur: string;
  price: { ge: number; ru: number };
  kg: { ge: number; ru: number };
  rub?: number;
  sheet?: string;
  reviews?: { n: string; t: string; c?: string; s?: number }[];
}
export const CFG: Schedule = Function("var window={};" + text("public/js/schedule-config.js") + ";return window.SCHEDULE")();
if (!CFG || !CFG.days) throw new Error("schedule-config.js: window.SCHEDULE ვერ წავიკითხე");

export const RUB = CFG.rub || 6500; // ბილეთის ფასი რუბლში
export const price = CFG.price.ge > 0 ? CFG.price.ge + " " + CFG.cur + " (" + RUB + " ₽)" : "";
export const priceR = CFG.price.ru > 0 ? CFG.price.ru + " " + CFG.cur + " (" + RUB + " ₽)" : "";
// KG: ამანათის ფასი 1 კგ-ზე; 0 = ფასი შეთანხმებით (ამანათზეა დამოკიდებული), საიტზე არ ჩანს
export const PR = CFG.price.ge || 200, KG = CFG.kg.ge || 0;

// კვირის დღეების სახელები: ორშაბათიდან კვირამდე
export const dnames = (a: number[], l: Lang) => a.slice().sort((a, b) => (a || 7) - (b || 7))
  .map(d => new Intl.DateTimeFormat(l, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 7 + d)))).join(", ");
// შუაღამის (00:00) გასვლა საქართველოდან იწერება წინა დღით
export const nightDays = (l: Lang) => dnames(CFG.days.ge.map(d => (d + 6) % 7), l);
// მოსკოვიდან გასვლის დრო (CFG.ruTime) ემატება მოსკოვის დღეებს: "სამშაბათი, შაბათი 06:00-ზე"
export const atRu = (l: Lang) => CFG.ruTime ? ({ ka: " " + CFG.ruTime + "-ზე", ru: " в " + CFG.ruTime, en: " at " + CFG.ruTime })[l] : "";
export const days = (kind: "ge" | "ru", l: Lang, time?: string) => kind === "ge" && time === "00:00"
  ? nightDays(l) + { ka: " (ღამით)", ru: " (ночью)", en: " (at night)" }[l]
  : dnames(CFG.days[kind], l) + (kind === "ru" ? atRu(l) : "");
export const geAll = (l: Lang) => ({
  ka: `${nightDays(l)} ღამის 00:00-ზე ბათუმიდან (თბილისიდან — ${dnames(CFG.days.ge, l)}, 06:00)`,
  ru: `из Батуми — ${nightDays(l)} ночью в 00:00 (из Тбилиси — ${dnames(CFG.days.ge, l)} в 06:00)`,
  en: `from Batumi ${nightDays(l)} at night, 00:00 (from Tbilisi ${dnames(CFG.days.ge, l)} 06:00)`
})[l];

// ---------------------------------------------------------------------
// უახლოესი გასვლები. თარიღები კვირის დღეებიდან ითვლება, გაუქმებული და დამატებული რეისების
// გათვალისწინებით. გასული თარიღი ქრება: აწყობისას აქ, ბრაუზერში კი script.js-ში (data-until).
// საიტი ყოველდღე თავიდან იწყობა (GitHub Actions).
// ---------------------------------------------------------------------
const NEXT_N = 8; // კვირაში 2 რეისით ≈ 4 კვირა
const mins = (x: string) => { const [h, m] = x.split(":"); return +h * 60 + +m; };
export interface Departure { until: number; d: Date }

// rev = მოსკოვიდან; stop = გაჩერების ნომერი (0 = ბათუმი)
export function nextDates(rev: boolean, stop: number): Departure[] {
  const kind = rev ? "ru" : "ge", off = (rev ? 3 : 4) * 36e5, base = (rev ? CFG.ruTime : CFG.stops[0]) || "00:00";
  const at = (ds: string, tm: string) => Date.parse(ds + "T" + tm + ":00Z") - off;
  const trips: number[] = [];
  for (let i = -1; i < 120; i++) {
    const day = new Date(NOW + off + i * 864e5), ds = day.toISOString().slice(0, 10);
    if (CFG.days[kind].includes(day.getUTCDay()) && !(CFG.cancel || []).includes(kind + "-" + ds)) trips.push(at(ds, base));
  }
  for (const a of CFG.add || []) if (a.k === kind) trips.push(at(a.date, a.time || base));
  const shift = rev ? 0 : (mins(CFG.stops[stop]) - mins(CFG.stops[0])) * 6e4;
  return [...new Set(trips.map(t => t + shift))].sort((a, b) => a - b)
    .map(t => {
      // მოსკოვიდან გასვლის საათი თუ მითითებული არ არის, თარიღი დღის ბოლომდე რჩება
      const until = rev && !CFG.ruTime ? t + 864e5 : t;
      // საქართველოდან 00:00-ზე გასვლა საიტზე წინა დღით იწერება ("სამშაბათი ... ღამის 00:00")
      const night = !rev && new Date(t + off).toISOString().slice(11, 16) === "00:00";
      return { until, d: new Date(t + off - (night ? 6e4 : 0)) };
    })
    .filter(x => x.until > NOW).slice(0, NEXT_N);
}

const MN_KA = ["იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი", "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი"];
const intl = (l: Lang, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(l === "ru" ? "ru-RU" : "en-GB", { ...o, timeZone: "UTC" });
const monthName = (d: Date, l: Lang) => l === "ka" ? MN_KA[d.getUTCMonth()] : intl(l, { day: "numeric", month: "long" }).formatToParts(d).find(p => p.type === "month")!.value;
export const dayLabel = (d: Date, l: Lang) => (l === "ka" ? WK_KA[d.getUTCDay()] : intl(l, { weekday: "long" }).format(d)) + ", " + d.getUTCDate() + " " + monthName(d, l);
const AND: Record<Lang, string> = { ka: " და ", ru: " и ", en: " and " };
const andList = (a: (string | number)[], l: Lang) => a.length > 1 ? a.slice(0, -1).join(", ") + AND[l] + a.at(-1) : String(a[0]);
// "9, 12 და 16 დეკემბერი, 2 იანვარი"
export const dateList = (list: Departure[], l: Lang) => {
  const groups: { d: Date; days: number[] }[] = [];
  for (const { d } of list) {
    const g = groups.at(-1);
    if (g && g.d.getUTCMonth() === d.getUTCMonth()) g.days.push(d.getUTCDate()); else groups.push({ d, days: [d.getUTCDate()] });
  }
  return groups.map(g => andList(g.days, l) + " " + monthName(g.d, l)).join(", ");
};
const WD: Record<Lang, string[]> = {
  ka: ["კვირას", "ორშაბათს", "სამშაბათს", "ოთხშაბათს", "ხუთშაბათს", "პარასკევს", "შაბათს"],
  ru: ["воскресеньям", "понедельникам", "вторникам", "средам", "четвергам", "пятницам", "субботам"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
};
export const wdays = (arr: number[], l: Lang) => ({ ka: "", ru: "по ", en: "every " })[l] + andList([...arr].sort((a, b) => (a || 7) - (b || 7)).map(d => WD[l][d]), l);
