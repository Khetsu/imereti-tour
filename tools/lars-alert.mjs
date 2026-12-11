// ზემო ლარსის შეტყობინება Telegram-ის არხზე (@imeretitour): როცა გზა ყველა ტრანსპორტისთვის იკეტება ან იხსნება.
// სტატუსს საიტის /api/lars იძლევა (ოფიციალური ცნობა: rescue.mia.gov.am, functions/api/lars.js → road.st).
// ვწერთ მხოლოდ მაშინ, როცა ორი ზედიზედ შემოწმება ერთსა და იმავე ახალ სტატუსს აჩვენებს, და არაუმეტეს 2 საათში ერთხელ.
// „limited“ (ნაწილობრივ ღია ან გაურკვეველი) შეტყობინებას არ იწვევს.
// პირველი გაშვება მხოლოდ იმახსოვრებს სტატუსს. TELEGRAM_BOT_TOKEN-ის გარეშე არაფერს აგზავნის, მხოლოდ ბეჭდავს და იმახსოვრებს.
// ცვლადები: TELEGRAM_BOT_TOKEN (GitHub secret), TELEGRAM_CHAT (ნაგულისხმევად @imeretitour), STATE (მდგომარეობის ფაილი),
// LARS_FILE (შესამოწმებლად: API-ის ნაცვლად JSON ფაილი).
import { readFileSync, writeFileSync } from "node:fs";

const STATE = process.env.STATE || "lars-state.json";
const TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const CHAT = process.env.TELEGRAM_CHAT || "@imeretitour";
const API = "https://www.imeretitour.com/api/lars?v=3";
const GAP = 2 * 3600 * 1000;
const UTM = "?utm_source=telegram&utm_medium=social&utm_campaign=lars_alert";

const load = () => { try { return JSON.parse(readFileSync(STATE, "utf8")); } catch { return null; } };
const save = s => writeFileSync(STATE, JSON.stringify(s, null, 1));

async function status() {
  if (process.env.LARS_FILE) return JSON.parse(readFileSync(process.env.LARS_FILE, "utf8"));
  const r = await fetch(API + "&t=" + Date.now(), { headers: { "User-Agent": "imeretitour lars-alert/1.0" } });
  if (!r.ok) throw new Error("api " + r.status);
  return r.json();
}

// ოფიციალური ცნობის განახლების დრო თბილისის დროით: „11.12, 14:36“
function when(iso) {
  const d = new Date(iso || "");
  if (isNaN(d)) return "";
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tbilisi", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d).map(x => [x.type, x.value]));
  return `${p.day}.${p.month}, ${p.hour}:${p.minute}`;
}

function message(st, upd) {
  const t = when(upd);
  const ru = st === "closed" ? "🔴 Верхний Ларс закрыт для всех видов транспорта" : "🟢 Верхний Ларс открыт для всех видов транспорта";
  const ka = st === "closed" ? "🔴 ზემო ლარსი დაკეტილია ყველა სახის ტრანსპორტისთვის" : "🟢 ზემო ლარსი გახსნილია ყველა სახის ტრანსპორტისთვის";
  return [
    ru,
    "По официальной сводке rescue.mia.gov.am" + (t ? ` (обновлено ${t} по Тбилиси)` : "") + ".",
    "Статус дороги и погода на перевале: https://www.imeretitour.com/ru/lars-status/" + UTM,
    "",
    ka,
    "სტატუსი და ამინდი: https://www.imeretitour.com/lars-status/" + UTM,
    "",
    "Имерети Тур — автобус и посылки Грузия ⇄ Москва · WhatsApp +995 598 80 80 22"
  ].join("\n");
}

async function send(text) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: CHAT, text, disable_web_page_preview: true })
  });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error("telegram " + r.status + " " + String(j.description || "").slice(0, 120));
}

const now = Date.now();
let j;
try { j = await status(); } catch (e) { console.log("სტატუსი ვერ მივიღე:", e.message); process.exit(0); }
const road = j && j.road;
const st = road && road.st;
if (!st) { console.log("გზის ცნობა არ არის, ვტოვებ"); process.exit(0); }
const upd = (road.ru && road.ru.upd) || (road.en && road.en.upd) || "";

const s = load();
if (!s) { save({ posted: st === "limited" ? null : st, cand: null, n: 0, last: 0 }); console.log("პირველი გაშვება, სტატუსი დავიმახსოვრე:", st); process.exit(0); }

if (st === "limited" || st === s.posted) {
  s.cand = null; s.n = 0; save(s);
  console.log("ცვლილება არ არის:", st, "(ბოლოს გამოქვეყნდა:", s.posted + ")");
  process.exit(0);
}

s.n = s.cand === st ? s.n + 1 : 1;
s.cand = st;
if (s.n < 2) { save(s); console.log("ახალი სტატუსი", st, "— ვამოწმებ კიდევ ერთხელ"); process.exit(0); }
if (s.last && now - s.last < GAP) { save(s); console.log("ბოლო შეტყობინებიდან 2 საათი არ გასულა, ვიცდი"); process.exit(0); }

const text = message(st, upd);
if (!TOKEN) {
  console.log("TELEGRAM_BOT_TOKEN არ არის — ამას გამოვაქვეყნებდი:\n" + text);
} else {
  try { await send(text); console.log("გამოქვეყნდა:", st); }
  catch (e) { save(s); console.log("ვერ გამოქვეყნდა:", e.message); process.exit(1); }
}
s.posted = st; s.cand = null; s.n = 0; s.last = now;
save(s);
