// საიტის საერთო მონაცემები: მისამართი, ენები, ბმულების აწყობა
import { text } from "./files";

export const SITE = "https://www.imeretitour.com/";
export const PHONE = "+995598808022";
export const WA_URL = "https://wa.me/995598808022";
export const TG_URL = "https://t.me/imeretitour_ge";
export const TEL_URL = "tel:+995598808022";
// რუსეთში WhatsApp იბლოკება, ამიტომ რუსულ გვერდებზე (/ru/…) Telegram-ის ღილაკი პირველია
export const tgFirst = (u: URL) => /\/ru(\/|$)/.test(u.pathname);
export const LANGS = ["ka", "ru", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const LOCALE: Record<Lang, string> = { ka: "ka_GE", ru: "ru_RU", en: "en_US" };
export const LANG_NAME: Record<Lang, string> = { ka: "ქართული", ru: "Русский", en: "English" };

// ენის პრეფიქსი: ქართული მთავარზეა, რუსული /ru/, ინგლისური /en/
export const lp = (l: Lang) => (l === "ka" ? "" : l + "/");
// გვერდის მისამართი: home → "", buses → "buses/"
export const pathOf = (id: string) => (id && id !== "home" ? id + "/" : "");
export const urlOf = (id: string, l: Lang = "ka") => SITE + lp(l) + pathOf(id);

// HTML-ში ჩასაწერი ტექსტის დაცვა
export const esc = (s: unknown) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// მთავარი მენიუ: [მისამართი, ტექსტის გასაღები]. „ლარსი ახლა“ მეორეა, რომ ტელეფონზეც ეგრევე ჩანდეს;
// მის წინ წერტილი გზის სტატუსს აჩვენებს (js/script.js → lpaint)
export const NAV: [string, string][] = [["", "nv0"], ["lars-status", "nvL"], ["buses", "nv1"], ["charter", "nv6"], ["schedule", "nv2"], ["parcels", "nv4"], ["info", "nv5"], ["faq", "nv3"]];

// Google My Maps ბმული ყველა გაჩერებით
export const STOPSMAP = text("src/data/stops-map.txt").trim();

// გვერდების სათაური და აღწერა (src/data/pages.json)
export interface PageMeta { title: string; desc: string; ogTitle?: string; ogDesc?: string; og?: string }
type PagesJson = Record<string, PageMeta & Partial<Record<Lang, Partial<PageMeta>>>>;
export const PAGES: PagesJson = JSON.parse(text("src/data/pages.json"));
export const meta = (id: string, l: Lang): PageMeta => (l === "ka" ? PAGES[id] : { ...PAGES[id], ...(PAGES[id][l] || {}) });
