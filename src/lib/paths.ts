// ყველა გვერდის სია: getStaticPaths-ისთვის და sitemap.xml-ისთვის (ერთი რიგით)
import { LANGS, PAGES, pathOf, lp, SITE, type Lang } from "./site";
import { CITY, CITYR, type City } from "./routes";
import { PCITY } from "./parcels";

export interface PageEntry { l: Lang; id: string; city?: City; pth: string; url: string; priority: string }

export function allPages(): PageEntry[] {
  const out: PageEntry[] = [];
  for (const l of LANGS) {
    for (const id of Object.keys(PAGES)) out.push({ l, id, pth: pathOf(id), url: SITE + lp(l) + pathOf(id), priority: id === "home" ? "1.0" : "0.8" });
    for (const c of CITY.concat(CITYR)) out.push({ l, id: "route", city: c, pth: "bus/" + c.slug + "/", url: SITE + lp(l) + "bus/" + c.slug + "/", priority: "0.9" });
    for (const c of PCITY) out.push({ l, id: "route", city: c, pth: "parcels/" + c.slug + "/", url: SITE + lp(l) + "parcels/" + c.slug + "/", priority: "0.8" });
  }
  return out;
}
