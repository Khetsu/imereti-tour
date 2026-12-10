// დროებითი (ნაბიჯი a): ძველი tools/build.mjs-ის page() ზუსტად, შაბლონის ტექსტზე
import { text, ver } from "./files";
import { TX } from "./i18n";
import { LANGS, LOCALE, LANG_NAME, NAV, SITE, STOPSMAP, esc, lp, meta, type Lang } from "./site";
import { stubs, phOf } from "./slim";
import { RTX, routeHtml, routeHtmlR, tbDesc } from "./routes";
import { GUIDES, homeSeo, routesNav } from "./home";
import { REVIEWS, reviewsAvg, reviewsHtml } from "./reviews";
import { pageJsonld, routeJsonld } from "./jsonld";
import type { PageEntry } from "./paths";

const tpl = text("src/data/template.html");

function slim(html: string, cur: string) {
  html = html.replace(/(<div class="pg[^"]*" id="p-([a-z-]+)"[^>]*>)([\s\S]*?)(?=\n    <!-- )/g, (m, open, name, body) => {
    if (name === cur || (name === "admin" && cur === "home")) return m;
    return open + "<div hidden>" + stubs(body) + "</div></div>";
  });
  if (cur !== "home") {
    html = html.replace(/(<div id="p-home">)([\s\S]*?)(?=\n    <!-- ===================== )/, (m, open, body) => {
      const keep = [...body.matchAll(/\n      <section class="[^"]*" id="(book|contact)">[\s\S]*?\n      <\/section>/g)].map(x => x[0]);
      let rest = body;
      keep.forEach(k => { rest = rest.replace(k, ""); });
      return open + keep.join("\n") + "\n      <div hidden>" + stubs(rest) + "</div>\n    </div>";
    });
  }
  return html;
}

export function renderPage(e: PageEntry): string {
  const { l, city } = e, id = city ? "route" : e.id;
  const K = TX[l], home = id === "home";
  const p = city ? { title: RTX(city)[l](city).title, desc: tbDesc(city, l) || RTX(city)[l](city).desc } : meta(id, l);
  const pth = e.pth;
  const depth = (l === "ka" ? 0 : 1) + pth.split("/").filter(Boolean).length;
  const B = "../".repeat(depth), LB = B + lp(l), U = e.url;
  let html = tpl
    .replace(/<!-- იმერეთი ტური · შაბლონი[\s\S]*?-->\n/, "<!-- იმერეთი ტური · ეს ფაილი იქმნება src/template.html-დან (node tools/build.mjs). ხელით ნუ შეცვლი. -->\n")
    .replace(/\{\{B\}\}((?:css|js)\/[\w.-]+\.(?:css|js))"/g, (m, f) => "{{B}}" + f + "?v=" + ver(f) + "\"")
    .replaceAll("{{B}}", B)
    .replaceAll("{{PAGE}}", city ? "bus/" + city.slug : home ? "" : id)
    .replaceAll("{{TITLE}}", esc(p.title))
    .replaceAll("{{DESC}}", esc(p.desc))
    .replaceAll("{{OGTITLE}}", esc(l === "ka" && !city ? (p as any).ogTitle || p.title : p.title))
    .replaceAll("{{OGDESC}}", esc(l === "ka" && !city ? (p as any).ogDesc || p.desc : p.desc))
    .replaceAll("{{URL}}", U)
    .replace("{{ROUTE}}", () => city ? (city.rev ? routeHtmlR : routeHtml)(city, l, LB) + "<div class=\"w\">{{GUIDES}}</div>" : "")
    .replaceAll("{{GUIDES}}", GUIDES)
    .replace("{{HOMESEO}}", () => home ? homeSeo(l, LB) : "")
    .replace('<p class="rv-avg" id="rvavg" hidden></p>', () => home && REVIEWS.length ? `<p class="rv-avg" id="rvavg">${reviewsAvg(l)}</p>` : '<p class="rv-avg" id="rvavg" hidden></p>')
    .replace('<div class="rvl" id="rvl"></div>', () => home ? `<div class="rvl" id="rvl">${reviewsHtml()}</div>` : '<div class="rvl" id="rvl"></div>')
    .replaceAll("{{STOPSMAP}}", esc(STOPSMAP));
  if (!city && (p as any).og) html = html.replace("images/og.jpg?v=4", (p as any).og);
  if (l !== "ka") html = html.replaceAll("images/og.jpg?v=4", "images/og-" + l + ".jpg?v=2");
  html = slim(html, id);
  if (/\{\{[A-Z]+\}\}/.test(html)) throw new Error("unfilled placeholder in " + l + "/" + pth);
  const ALT = { ka: ["იმერეთი ტურის ავტობუსი საქართველო — მოსკოვი", "იმერეთი ტურის ავტობუსის სალონი"], ru: ["Автобус Москва — Грузия «Имерети Тур»", "Салон автобуса Москва — Грузия «Имерети Тур»"], en: ["Imereti Tour Georgia — Moscow bus", "Inside the Imereti Tour Georgia — Moscow bus"] }[l];
  html = html.replaceAll('alt="Imereti Tour — ავტობუსი / автобус"', `alt="${ALT[0]}"`).replaceAll('alt="Imereti Tour — სალონი / салон"', `alt="${ALT[1]}"`);
  html = html
    .replace('<html lang="ka">', `<html lang="${l}">`)
    .replace('<body data-page=', `<body data-lang="${l}" data-page=`)
    .replace('content="ka_GE"', `content="${LOCALE[l]}"`);
  const alt = LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${SITE + lp(x) + pth}">`).join("\n    ") + `\n    <link rel="alternate" hreflang="x-default" href="${SITE + pth}">`;
  html = html.replace(/(<link rel="canonical"[^>]*>)/, `$1\n    ${alt}`);
  html = html.replace(/(<([a-z0-9]+)\b[^>]*\sdata-i="([^"]+)"[^>]*>)(<\/\2>)/g, (m, open, tag, key, close) => K[key] ? open + esc(K[key]) + close : m);
  html = html.replace(/<a\b([^>]*?)\sdata-href="([^"]+)"/g, (m, a, h) => /\shref=/.test(a) ? m : `<a${a} href="${LB}${h}/" data-href="${h}"`);
  const nav = NAV.map(([h, k]) => `<a href="${LB + (h ? h + "/" : "") || "./"}" data-p="${h}"${!city && (h || "home") === id ? ' aria-current="page"' : ""}>${esc(K[k] || h)}</a>`).join("");
  html = html.replace('<nav class="mn" id="mn" aria-label="Pages"></nav>', `<nav class="mn" id="mn" aria-label="Pages">${nav}</nav>`);
  html = html.replace(/<button data-l="(ka|ru|en)">(KA|RU|EN)<\/button>/g, (m, x, t) => `<button data-l="${x}"${x === l ? ' aria-pressed="true"' : ""}>${t}</button>`);
  html = html.replace("</footer>", () => `  ${routesNav(l, LB)}\n      <nav class="w ft-lang" aria-label="Language">${LANGS.map(x => `<a href="${B + lp(x) + pth || "./"}" hreflang="${x}" lang="${x}"${x === l ? ' aria-current="true"' : ""}>${LANG_NAME[x]}</a>`).join("")}</nav>\n    </footer>`);
  const ld = city ? routeJsonld(city, l, p, K, U) : pageJsonld(id, l, p, K);
  html = html.replace("</head>", () => "    " + ld + "\n  </head>");
  const ph = home ? null : phOf(city ? "bus/" + city.slug : id);
  if (ph && html.includes('class="phd phd3"')) html = html.replace(/(\n\s*<link rel="stylesheet" href="[^"]*css\/style\.css)/, `\n    <link rel="preload" as="image" href="${B}${ph}" media="(max-width:759px)" fetchpriority="high">$1`);
  return html;
}
