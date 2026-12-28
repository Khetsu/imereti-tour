// სტრუქტურირებული მონაცემები (JSON-LD): საიტის სახელი, კომპანია, ლოგო, კითხვები, ბილიკი, მარშრუტი
import type { Dict } from "./i18n";
import { SITE, PHONE, LANGS, NAV, lp, urlOf, meta, type Lang, type PageMeta } from "./site";
import { CFG, PR, RUB } from "./schedule";
import { HOMESEO } from "./home";
import { faqOf, RTX, type City } from "./routes";
import { PT } from "./parcels";

const script = (g: object) => '<script type="application/ld+json">' + JSON.stringify(g).replace(/</g, "\\u003c") + "</script>";

function graphOf(id: string, l: Lang, p: PageMeta, K: Dict): object[] {
  const name = K.brand || "იმერეთი ტური";
  const g: object[] = [
    { "@type": "WebSite", "@id": SITE + "#site", name: "იმერეთი ტური", alternateName: ["Imereti Tour", "Имерети Тур", "imeretitour.com"], url: SITE, inLanguage: LANGS },
    {
      "@type": ["Organization", "TravelAgency"], "@id": SITE + "#org", name: "იმერეთი ტური", alternateName: ["Imereti Tour", "Имерети Тур"], url: SITE,
      logo: SITE + "images/icon-512.png", image: [SITE + "images/og.jpg"].concat(["bus-verhoeven-hotel", "bus-alaibus-side", "interior-warm", "interior-blue", "bus-kutaisi-lukoil-night", "bus-sarp-border"].map(n => SITE + "images/real/" + n + ".jpg")), telephone: PHONE, sameAs: ["https://yandex.ru/maps/org/imereti_tour/196350586143/", "https://t.me/imeretitour", "https://www.facebook.com/profile.php?id=61596622898121", "https://www.facebook.com/Imeretitour/", "https://vk.com/imeretitour", "https://ok.ru/group/70000060538721", "https://www.youtube.com/@imeretitourge"],
      description: meta("home", l).desc, areaServed: ["GE", "RU"],
      address: { "@type": "PostalAddress", streetAddress: "11 Gogol Street (New Bus Station)", addressLocality: "Batumi", addressCountry: "GE" },
      geo: { "@type": "GeoCoordinates", latitude: 41.6430335, longitude: 41.6691897 },
      contactPoint: { "@type": "ContactPoint", telephone: PHONE, contactType: "customer service", availableLanguage: ["ka", "ru", "en"] },
      priceRange: `${PR} GEL / ${RUB} RUB`, /* ფასები schedule-config.js-დან */ currenciesAccepted: "GEL, RUB",
      knowsAbout: ["Bus Moscow — Georgia", "Автобус Москва — Грузия", "Автобус Москва — Тбилиси", "Автобус Москва — Кутаиси", "Автобус Москва — Батуми", "Автобус Москва — Кобулети", "Автобус Москва — Поти", "Посылки в Грузию из Москвы", "Аренда автобуса в Грузии", "Bus rental in Tbilisi and Batumi", "ავტობუსის ქირაობა", "Upper Lars border crossing"],
      hasOfferCatalog: { "@type": "OfferCatalog", name: "Imereti Tour", itemListElement: [
        { "@type": "Offer", name: "Bus ticket Georgia ⇄ Moscow (Batumi, Kobuleti, Poti, Kutaisi, Tbilisi ⇄ Moscow Annino)", price: PR, priceCurrency: "GEL", url: SITE, image: SITE + "images/real/bus-verhoeven-hotel.jpg" },
        { "@type": "Offer", name: "Bus ticket Moscow ⇄ Georgia (price in rubles)", price: RUB, priceCurrency: "RUB", url: SITE + "ru/", image: SITE + "images/real/bus-verhoeven-hotel.jpg" },
        { "@type": "Offer", name: "Parcel delivery Georgia ⇄ Moscow", description: "Price depends on the parcel (size, weight, contents); agreed on WhatsApp or Telegram", url: SITE + "parcels/" },
        { "@type": "Offer", name: "Bus charter in Georgia and to Europe", url: SITE + "charter/" }] }
    },
    { "@type": "WebPage", "@id": urlOf(id, l) + "#page", url: urlOf(id, l), name: p.title, description: p.desc, isPartOf: { "@id": SITE + "#site" }, about: { "@id": SITE + "#org" }, inLanguage: l }
  ];
  if (id !== "home") g.push({
    "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: K.nv0 || name, item: urlOf("home", l) },
      { "@type": "ListItem", position: 2, name: id === "new-year" ? K.nyN : id === "travel-guide" ? K.tgN : id === "lars" ? K.laN : id === "how-to-get" ? K.hgN : id === "lars-status" ? K.lsN : id === "imereti" ? K.imN : id === "parcel-guide" ? K.pgN : K[NAV.find(n => n[0] === id)![1]], item: urlOf(id, l) }]
  });
  // ავტობუსის დაქირავება: სერვისი + ხშირი კითხვები; ზემო ლარსი: სტატია
  if (id === "charter") g.push(
    { "@type": "Service", name: K.cpH, description: K.chT, serviceType: "Bus charter", provider: { "@id": SITE + "#org" },
      areaServed: ["GE", "Europe"], url: urlOf(id, l), inLanguage: l },
    { "@type": "FAQPage", mainEntity: [1, 2, 3, 4].map(i => ({ "@type": "Question", name: K["cq" + i], acceptedAnswer: { "@type": "Answer", text: K["ca" + i] } })) });
  if (id === "parcel-guide") g.push({ "@type": "Article", headline: K.pgH, description: K.pgS, inLanguage: l, url: urlOf(id, l),
    image: SITE + "images/og.jpg", author: { "@id": SITE + "#org" }, publisher: { "@id": SITE + "#org" }, datePublished: "2026-11-20", dateModified: "2026-11-20" });
  if (id === "travel-guide") g.push({ "@type": "Article", headline: K.tgH, description: K.tgS, inLanguage: l, url: urlOf(id, l),
    image: SITE + "images/og.jpg", author: { "@id": SITE + "#org" }, publisher: { "@id": SITE + "#org" }, datePublished: "2026-11-21", dateModified: "2026-11-21" },
    { "@type": "FAQPage", mainEntity: [7, 8, 9].map(i => ({ "@type": "Question", name: K["q" + i], acceptedAnswer: { "@type": "Answer", text: K["a" + i] } })) });
  if (id === "lars-status" || id === "imereti") { const p = id === "imereti" ? "im" : "ls", q = id === "imereti" ? "imq" : "lsq", a = id === "imereti" ? "ima" : "lsa";
    g.push({ "@type": "Article", headline: K[p + "H"], description: K[p + "S"], inLanguage: l, url: urlOf(id, l),
    image: SITE + "images/og.jpg", author: { "@id": SITE + "#org" }, publisher: { "@id": SITE + "#org" }, datePublished: "2026-11-27", dateModified: id === "imereti" ? "2026-11-27" : "2026-12-11" },
    { "@type": "FAQPage", mainEntity: [1, 2, 3].map(i => ({ "@type": "Question", name: K[q + i], acceptedAnswer: { "@type": "Answer", text: K[a + i] } })) }); }
  if (id === "how-to-get") g.push({ "@type": "Article", headline: K.hgH, description: K.hgS, inLanguage: l, url: urlOf(id, l),
    image: SITE + "images/og.jpg", author: { "@id": SITE + "#org" }, publisher: { "@id": SITE + "#org" }, datePublished: "2026-11-27", dateModified: "2026-11-27" },
    { "@type": "FAQPage", mainEntity: [1, 2, 3].map(i => ({ "@type": "Question", name: K["hgq" + i], acceptedAnswer: { "@type": "Answer", text: K["hga" + i] } })) });
  if (id === "lars") g.push({ "@type": "Article", headline: K.laH, description: K.laS, inLanguage: l, url: urlOf(id, l),
    image: SITE + "images/og.jpg", author: { "@id": SITE + "#org" }, publisher: { "@id": SITE + "#org" }, datePublished: "2026-11-18", dateModified: "2026-12-15" },
    { "@type": "FAQPage", mainEntity: [6, 1, 2, 3, 4, 5].map(i => ({ "@type": "Question", name: K["laq" + i], acceptedAnswer: { "@type": "Answer", text: K["laa" + i] } })) });
  if (id === "parcels") g.push({ "@type": "FAQPage", mainEntity: [1, 2, 3, 4, 5, 6, 7].map(i => ({ "@type": "Question", name: K["pkq" + i], acceptedAnswer: { "@type": "Answer", text: K["pka" + i] } })) });
  if (id === "home") g.push({ "@type": "FAQPage", mainEntity: HOMESEO[l].q.map(q => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) });
  if (id === "faq") g.push({
    "@type": "FAQPage", mainEntity: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => K["q" + i] && K["a" + i]).map(i => ({
      "@type": "Question", name: K["q" + i], acceptedAnswer: { "@type": "Answer", text: K["a" + i] }
    }))
  });
  return g;
}

// ჩვეულებრივი გვერდი
export const pageJsonld = (id: string, l: Lang, p: PageMeta, K: Dict) =>
  script({ "@context": "https://schema.org", "@graph": graphOf(id, l, p, K) });

// ქალაქის გვერდი: მთავარის მონაცემები + საკუთარი ბილიკი, კითხვები და მარშრუტი (BusTrip)
export function routeJsonld(city: City, l: Lang, p: PageMeta, K: Dict, U: string) {
  const t = RTX(city)[l](city);
  const g: any[] = graphOf("home", l, p, K)
    .filter((x: any) => x["@type"] !== "BreadcrumbList" && x["@type"] !== "FAQPage")
    .map((x: any) => x["@type"] === "WebPage" ? { ...x, "@id": U + "#page", url: U } : x);
  g.push({ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: K.nv0, item: SITE + lp(l) }, { "@type": "ListItem", position: 2, name: t.h1, item: U }] });
  g.push({ "@type": "FAQPage", mainEntity: faqOf(city, l, t).map(q => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) });
  const MSK = { "@type": "BusStop", name: city.rev ? t.start : t.end, address: "МКАД 33 км, владение 6, стр. 5, Москва", geo: { "@type": "GeoCoordinates", latitude: 55.578679, longitude: 37.588061 } }, GEO = { "@type": "BusStop", name: city.n[l] };
  const pr = city.rev ? CFG.price.ru : CFG.price.ge;
  g.push({ "@type": "BusTrip", name: t.h1, image: [SITE + "images/real/bus-verhoeven-hotel.jpg", SITE + "images/real/interior-blue.jpg"], provider: { "@id": SITE + "#org" }, departureBusStop: city.rev ? MSK : GEO, arrivalBusStop: city.rev ? GEO : MSK, ...(pr > 0 ? { offers: { "@type": "Offer", price: pr, priceCurrency: "GEL", url: U } } : {}) });
  return script({ "@context": "https://schema.org", "@graph": g });
}

// ამანათების ქალაქის გვერდი: მთავარის მონაცემები + ბილიკი (მთავარი › ამანათები › ქალაქი), კითხვები და სერვისი
export function parcelJsonld(city: City, l: Lang, p: PageMeta, K: Dict, U: string) {
  const t = PT[l](city);
  const g: any[] = graphOf("home", l, p, K)
    .filter((x: any) => x["@type"] !== "BreadcrumbList" && x["@type"] !== "FAQPage")
    .map((x: any) => x["@type"] === "WebPage" ? { ...x, "@id": U + "#page", url: U } : x);
  g.push({ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: K.nv0, item: SITE + lp(l) }, { "@type": "ListItem", position: 2, name: K.nv4, item: urlOf("parcels", l) }, { "@type": "ListItem", position: 3, name: t.h1, item: U }] });
  g.push({ "@type": "FAQPage", mainEntity: t.faq.map(q => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) });
  const MOSCOW = { ka: "მოსკოვი", ru: "Москва", en: "Moscow" }[l];
  g.push({ "@type": "Service", name: t.h1, serviceType: "Parcel delivery by bus", description: p.desc, provider: { "@id": SITE + "#org" }, url: U, inLanguage: l,
    areaServed: [{ "@type": "City", name: city.n[l] }, { "@type": "City", name: MOSCOW }] });
  return script({ "@context": "https://schema.org", "@graph": g });
}
