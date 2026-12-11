// ერთი გვერდის „კონტექსტი“: ენა, ტექსტები, ბმულების საფუძველი. ყველა კომპონენტი ამას იღებს (prop `c`).
import { ver } from "./files";
import { TX, type Dict } from "./i18n";
import { meta, lp, type Lang, type PageMeta } from "./site";
import { RTX, tbDesc, type City } from "./routes";
import { PT } from "./parcels";
import type { PageEntry } from "./paths";

export interface PageCtx {
  l: Lang;
  K: Dict;              // ტექსტები ამ ენაზე (public/js/script.js → T, T2, T3)
  id: string;           // გვერდი: home, buses, … ან route (ქალაქის გვერდი)
  city?: City;          // მხოლოდ ქალაქის გვერდზე
  home: boolean;
  pth: string;          // მისამართი ენის გარეშე: "", "buses/", "bus/batumi-moscow/"
  url: string;          // სრული მისამართი (canonical)
  p: PageMeta;          // სათაური და აღწერა
  B: string;            // ფარდობითი გზა საიტის ძირამდე: "", "../", "../../"
  LB: string;           // B + ენის პრეფიქსი
  link: (h: string) => string;     // შიდა ბმული: link("schedule") → "../schedule/"
  asset: (f: string) => string;    // css/js ვერსიით: asset("css/style.css") → "../css/style.css?v=1a2b3c4d"
  alt: { bus: string; salon: string };
}

const ALT: Record<Lang, { bus: string; salon: string }> = {
  ka: { bus: "იმერეთი ტურის ავტობუსი საქართველო — მოსკოვი", salon: "იმერეთი ტურის ავტობუსის სალონი" },
  ru: { bus: "Автобус Москва — Грузия «Имерети Тур»", salon: "Салон автобуса Москва — Грузия «Имерети Тур»" },
  en: { bus: "Imereti Tour Georgia — Moscow bus", salon: "Inside the Imereti Tour Georgia — Moscow bus" }
};

export function ctxOf(e: PageEntry): PageCtx {
  const { l, city, pth, url } = e;
  const id = city ? "route" : e.id;
  const p: PageMeta = city?.pc ? { title: PT[l](city).title, desc: PT[l](city).desc }
    : city ? { title: RTX(city)[l](city).title, desc: tbDesc(city, l) || RTX(city)[l](city).desc } : meta(id, l);
  const B = "../".repeat((l === "ka" ? 0 : 1) + pth.split("/").filter(Boolean).length);
  const LB = B + lp(l);
  return {
    l, K: TX[l], id, city, home: id === "home", pth, url, p, B, LB,
    link: h => LB + h + "/",
    asset: f => B + f + "?v=" + ver(f),
    alt: ALT[l]
  };
}
