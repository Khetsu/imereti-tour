// ამინდი ზემო ლარსის გამშვებ პუნქტსა და ჯვრის უღელტეხილზე (წყარო: MET Norway, CC BY 4.0).
// პასუხი 30 წუთით ინახება Cloudflare-ის ქეშში. ეს მხოლოდ ამინდია და არა საზღვრის სტატუსი.
const POINTS = [["lars", 42.744, 44.628, 1100], ["pass", 42.506, 44.454, 2380]];

export function summarize(json, now = Date.now()) {
  const series = json.properties.timeseries;
  const code = d => (d.next_1_hours || d.next_6_hours || d.next_12_hours || {}).summary?.symbol_code || "";
  const first = series.find(s => Date.parse(s.time) >= now - 36e5) || series[0];
  const days = {};
  let coveredUntil = 0;
  for (const s of series) {
    const t = Date.parse(s.time), d = s.data, key = new Date(t + 4 * 36e5).toISOString().slice(0, 10); // თბილისის დღე
    if (t < now - 36e5) continue;
    const day = days[key] || (days[key] = { date: key, min: 99, max: -99, mm: 0, snow: false, code: "", at: 99 });
    const temp = d.instant.details.air_temperature;
    day.min = Math.min(day.min, temp);
    day.max = Math.max(day.max, temp);
    // ნალექი ორჯერ არ ითვლება: ან საათობრივი, ან 6-საათიანი ინტერვალი
    const p = d.next_1_hours ? [d.next_1_hours, 1] : d.next_6_hours ? [d.next_6_hours, 6] : null;
    if (p && t >= coveredUntil) {
      day.mm += p[0].details?.precipitation_amount || 0;
      coveredUntil = t + p[1] * 36e5;
    }
    if (/snow|sleet/.test(code(d))) day.snow = true;
    const dist = Math.abs(new Date(t + 4 * 36e5).getUTCHours() - 12); // დღის სიმბოლო: შუადღესთან ახლოს
    if (dist < day.at && code(d)) { day.at = dist; day.code = code(d); }
  }
  return {
    now: { temp: first.data.instant.details.air_temperature, wind: first.data.instant.details.wind_speed, code: code(first.data), time: first.time },
    days: Object.values(days).slice(0, 3).map(({ at, ...x }) => ({ ...x, min: Math.round(x.min), max: Math.round(x.max), mm: Math.round(x.mm * 10) / 10 }))
  };
}

const reply = (body, status, cache) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache, "x-robots-tag": "noindex" }
});

// ზემო ლარსის გზის ოფიციალური სტატუსი: სომხეთის შსს სამაშველო სამსახურის ყოველდღიური ცნობა გზების შესახებ
// (rescue.mia.gov.am; ისინი წერენ საქართველოს შსს-ისა და ჩრდილოეთ ოსეთის მონაცემებით). ვიღებთ უახლეს ცნობას,
// მისგან მხოლოდ „О Ларсе / About Larsi“ აბზაცს, უცვლელად, წყაროსა და განახლების დროსთან ერთად.
const RS = "https://rescue.mia.gov.am";
const ROAD = {
  ru: { list: "/ru/all-news-1", link: /href="(\/ru\/articles\/news\/[^"]*(?:закрыт|автодорог|roads)[^"]*)"/i, head: /О\s+Ларсе/i, stop: /Напоминание/i },
  en: { list: "/en/all-news-1", link: /href="(\/en\/articles\/news\/[^"]*(?:roads|closed)[^"]*)"/i, head: /About\s+Lars/i, stop: /Reminder/i }
};
const strip = s => s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

// უახლესი ცნობის ბმული სიიდან (სიაში უახლესი პირველია)
export function roadLink(listHtml, lang) {
  const m = listHtml.match(ROAD[lang].link);
  return m ? RS + m[1] : null;
}

// ცნობიდან ლარსის აბზაცი (1-2 აბზაცი სათაურის შემდეგ) და განახლების დრო
export function roadText(html, lang) {
  const R = ROAD[lang], body = html.split("__NUXT_DATA__")[0];
  const ps = body.match(/<p[^>]*>[\s\S]*?<\/p>/g) || [];
  const i = ps.findIndex(p => R.head.test(strip(p)) && strip(p).length < 40);
  if (i < 0) return null;
  const out = [];
  for (const p of ps.slice(i + 1, i + 3)) {
    const t = strip(p);
    if (!t || R.stop.test(t) || /^<p[^>]*>\s*<em>/.test(p)) break;
    out.push(t);
  }
  if (!out.length || !/Ларс|Lars/i.test(out.join(" "))) return null;
  const upd = (html.match(/og:updated:time" content="([^"]+)"/) || html.match(/article:published_time" content="([^"]+)"/) || [])[1] || null;
  return { t: out.join(" "), upd };
}

// მოკლე ნიშანი: closed / open / limited. ეჭვის შემთხვევაში — limited (მომხმარებელი სრულ ტექსტს მაინც ხედავს)
export function roadState(t) {
  const s = t.toLowerCase(), closed = /закрыт|closed/.test(s), open = /открыт|\bopen/.test(s);
  if (closed && !open && /(всех видов|all types)/.test(s) && !/кроме|except/.test(s)) return "closed";
  if (open && !closed && /(всех видов|all types)/.test(s)) return "open";
  return "limited";
}

export async function road() {
  // რუსული ბმული კირილიცას შეიცავს: new URL(...).href მას სწორად კოდავს (%D0%...)
  const get = async u => { const r = await fetch(new URL(u).href, { headers: { "User-Agent": "imeretitour.com lars-status/1.0", "Accept-Language": "ru,en;q=0.8" } }); if (!r.ok) throw new Error(r.status + " " + u.slice(RS.length, RS.length + 40)); return r.text(); };
  const errs = [];
  const one = async lang => {
    for (let i = 0; ; i++) {
      try {
        const url = roadLink(await get(RS + ROAD[lang].list), lang);
        if (!url) throw new Error("no link");
        const x = roadText(await get(url), lang);
        if (!x) throw new Error("no text");
        return { ...x, url };
      } catch (e) {
        if (i) { errs.push(lang + ": " + String(e && e.message || e).slice(0, 80)); return null; }
        await new Promise(r => setTimeout(r, 700));
      }
    }
  };
  const [ru, en] = await Promise.all(["ru", "en"].map(one));
  if (!ru && !en) return null;
  return { st: roadState((ru || en).t), ru, en, source: "rescue.mia.gov.am", ...(errs.length ? { errs } : {}) };
}

export async function onRequestGet(context) {
  const cache = caches.default;
  const key = new Request(new URL("/api/lars?v=3", context.request.url));
  const hit = await cache.match(key);
  if (hit) return hit;
  const weather = async () => {
    const points = {};
    await Promise.all(POINTS.map(async ([id, lat, lon, alt]) => {
      const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}&altitude=${alt}`,
        { headers: { "User-Agent": "lars-weather-widget/1.0" } });
      if (!r.ok) throw new Error("met " + r.status);
      points[id] = summarize(await r.json());
    }));
    return points;
  };
  const [w, rd] = await Promise.all([weather().catch(() => null), road().catch(() => null)]);
  if (!w && !rd) return reply({ error: true }, 502, "no-store");
  // თუ რომელიმე ნაწილი ვერ მოვიდა, მოკლე ქეში (5 წთ), რომ მალე ხელახლა ვცადოთ
  const full = w && rd && rd.ru && rd.en;
  const res = reply({ source: "MET Norway", points: w, road: rd }, 200, "public, max-age=" + (full ? 1200 : 300));
  context.waitUntil(cache.put(key, res.clone()));
  return res;
}
