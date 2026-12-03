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

export async function onRequestGet(context) {
  const cache = caches.default;
  const key = new Request(new URL("/api/lars?v=1", context.request.url));
  const hit = await cache.match(key);
  if (hit) return hit;
  try {
    const points = {};
    await Promise.all(POINTS.map(async ([id, lat, lon, alt]) => {
      const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}&altitude=${alt}`,
        { headers: { "User-Agent": "lars-weather-widget/1.0" } });
      if (!r.ok) throw new Error("met " + r.status);
      points[id] = summarize(await r.json());
    }));
    const res = reply({ source: "MET Norway", points }, 200, "public, max-age=1800");
    context.waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) {
    return reply({ error: true }, 502, "no-store");
  }
}
