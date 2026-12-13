// Cloudflare-ის საწყისი მისამართი (imereti-tour.pages.dev) Google-ში საიტის ასლად ჩანდა:
// ყველა მოთხოვნა იქიდან 301-ით გადადის მთავარ დომენზე (იგივე გზით).
export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === "imereti-tour.pages.dev") {
    return Response.redirect("https://www.imeretitour.com" + url.pathname + url.search, 301);
  }
  // მოკლე ბმული შეფასებისთვის (მგზავრს WhatsApp-ში ან ავტობუსის QR-ით): imeretitour.com/review → შეფასების ფორმა
  const rv = url.pathname.match(/^\/(?:(ru|en)\/)?review\/?$/);
  if (rv) {
    const src = url.searchParams.get("s") === "qr" ? "qr" : "link";
    return Response.redirect(`https://www.imeretitour.com/${rv[1] ? rv[1] + "/" : ""}?utm_source=review&utm_medium=${src}#review`, 302);
  }
  // ლარსის გვერდები: ძველი ასლი (304) არ გამოდგება, რადგან გზის ცნობა გვერდში ცოცხლად იწერება (იხ. ქვემოთ)
  const lars = context.request.method === "GET" && url.pathname.match(LARS_PATH);
  let req = context.request;
  if (lars) {
    const h = new Headers(req.headers);
    h.delete("if-none-match");
    h.delete("if-modified-since");
    req = new Request(req, { headers: h });
  }
  const res = await context.next(req);
  const out = new Response(res.body, res);
  // ბრაუზერს ვეუბნებით, რომ ეს საიტი ყოველთვის დაცული კავშირით (https) გახსნას (1 წელი)
  out.headers.set("Strict-Transport-Security", "max-age=31536000");
  if (lars && res.status === 200 && (res.headers.get("content-type") || "").includes("text/html")) {
    out.headers.delete("etag");
    out.headers.delete("last-modified");
    try {
      const block = larsBlock(await larsRoad(context, url), lars[1] || "ka");
      if (block) return new HTMLRewriter().on("div[data-lw]", { element(e) { e.removeAttribute("hidden"); e.setInnerContent(block, { html: true }); } }).transform(out);
    } catch (e) { /* ცნობა ვერ ჩაიწერა: გვერდი უცვლელად მიდის, ბრაუზერი მას თავად ჩატვირთავს */ }
  }
  return out;
}

// ======================================================================
// ზემო ლარსის გზის ოფიციალური ცნობა პირდაპირ HTML-ში (lars და lars-status გვერდები, 3 ენა).
// Google, Yandex და AI-ასისტენტები ხშირად JavaScript-ს არ უშვებენ: ასე ისინიც ხედავენ ცნობას და მის დროს.
// ცნობა მოდის მხოლოდ ქეშიდან (/api/lars, functions/api/lars.js): გვერდი არასოდეს ელოდება გარე საიტს.
// ქეში ცარიელია → გვერდი ბლოკის გარეშე მიდის (ბრაუზერი თავად ჩატვირთავს), ქეში კი ფონურად ივსება.
// HTML უნდა ემთხვეოდეს lrHtml()-ს (js/script.js): იგივე ტექსტები, კლასები, 48-საათიანი წესი.
// ======================================================================
const LARS_PATH = /^\/(?:(ru|en)\/)?(?:lars|lars-status)\/$/;

async function larsRoad(context, url) {
  const key = new Request(new URL("/api/lars?v=3", url));
  const hit = await caches.default.match(key);
  if (!hit) {
    context.waitUntil(fetch(key.url).catch(() => { }));
    return null;
  }
  const j = await hit.json();
  return j && j.road;
}

const LRT = {
  ka: { h: "ზემო ლარსი: ოფიციალური ცნობა გზის შესახებ", st: { closed: "გზა სტეფანწმინდა — ლარსი დაკეტილია", open: "გზა სტეფანწმინდა — ლარსი ღიაა", limited: "გზაზე შეზღუდვებია — იხილეთ ცნობა" }, by: "სომხეთის შსს სამაშველო სამსახური (საქართველოს შსს-ისა და ჩრდილოეთ ოსეთის მონაცემებით)", upd: "განახლდა", tz: "თბილისის დროით", src: "წყარო", note: "სტატუსი შეიძლება საათობრივად შეიცვალოს. ჩვენი რეისის შესახებ მოგვწერეთ WhatsApp-ში (+995 598 80 80 22) ან Telegram-ში (@imeretitour_ge).", mo: ["იან", "თებ", "მარ", "აპრ", "მაი", "ივნ", "ივლ", "აგვ", "სექ", "ოქტ", "ნოე", "დეკ"] },
  ru: { h: "Верхний Ларс: официальная сводка о дороге", st: { closed: "Дорога Степанцминда — Ларс закрыта", open: "Дорога Степанцминда — Ларс открыта", limited: "На дороге ограничения — см. сводку" }, by: "Спасательная служба МВД Армении (по данным МВД Грузии и МЧС Северной Осетии)", upd: "обновлено", tz: "по Тбилиси", msk: "мск", src: "Источник", note: "Обстановка может меняться по часам. О нашем рейсе спросите в WhatsApp (+995 598 80 80 22) или Telegram (@imeretitour_ge).", mo: ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"] },
  en: { h: "Upper Lars: official road bulletin", st: { closed: "Stepantsminda — Lars road is closed", open: "Stepantsminda — Lars road is open", limited: "Restrictions on the road — see the bulletin" }, by: "Rescue Service of Armenia's Ministry of Internal Affairs (based on data from Georgia's MIA and North Ossetia's EMERCOM)", upd: "updated", tz: "Tbilisi time", src: "Source", note: "The situation can change by the hour. Ask us about our trip on WhatsApp (+995 598 80 80 22) or Telegram (@imeretitour_ge).", mo: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] }
};

export function larsBlock(r, L, now = Date.now()) {
  const t = LRT[L];
  if (!r || !t) return "";
  const b = (L == "en" ? r.en : r.ru) || r.ru || r.en;
  if (!b || !b.t || !b.upd || !(now - Date.parse(b.upd) <= 48 * 36e5)) return "";
  const hm = ms => { const d = new Date(ms); return ("0" + d.getUTCHours()).slice(-2) + ":" + ("0" + d.getUTCMinutes()).slice(-2); };
  const u = Date.parse(b.upd), g = new Date(u + 4 * 36e5);
  const when = g.getUTCDate() + " " + t.mo[g.getUTCMonth()] + ", " + hm(u + 4 * 36e5) + " " + t.tz + (L == "ru" ? " (" + hm(u + 3 * 36e5) + " " + t.msk + ")" : "");
  // სხვა საიტის ტექსტი: ყოველთვის ვასუფთავებთ, ბმული მხოლოდ წყაროს საიტზე
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const link = /^https:\/\/rescue\.mia\.gov\.am\//.test(b.url || "") ? ' <a href="' + esc(b.url) + '" target="_blank" rel="noopener">' + t.src + " →</a>" : "";
  const st = t.st[r.st] ? r.st : "limited";
  // შუქნიშანი: სამივე ფერი, მოქმედი განათებულია
  const tl = [["open", "g"], ["limited", "y"], ["closed", "r"]].map(([k, c], i) => '<i class="' + c + (k == st ? " on" : "") + '">' + ({ ka: ["ღიაა", "შეზღუდვები", "დაკეტილია"], ru: ["Открыт", "Ограничения", "Закрыт"], en: ["Open", "Restrictions", "Closed"] })[L][i] + "</i>").join("");
  return '<div class="lr lr-' + st + '"><div class="lr-tl">' + tl + '</div><h2>' + t.h + '</h2><p class="lr-st"><b>' + t.st[st] + "</b></p><blockquote>«" + esc(b.t) + '»</blockquote><p class="note">' + t.by + ", " + t.upd + ": " + when + "." + link + '</p><p class="note">' + t.note + "</p></div>";
}
