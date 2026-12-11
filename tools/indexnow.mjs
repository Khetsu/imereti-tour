/* IndexNow: Bing-ს, Yandex-ს და სხვა საძიებოებს ატყობინებს საიტის გვერდებს (ცოცხალი sitemap.xml-დან).
   ყველა გვერდი:        node tools/indexnow.mjs
   მხოლოდ შეცვლილები:   node tools/indexnow.mjs dist/ru/lars/index.html dist/llms.txt ...   (ასე უშვებს GitHub Action-ი build-ის შემდეგ) */
const KEY = "3f4a74eef743b77cc50170aff5d4ce9b";
const SITE = "https://www.imeretitour.com/";
const map = await (await fetch(SITE + "sitemap.xml")).text();
let urls = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (!urls.length) throw new Error("sitemap.xml ცარიელია");
const args = process.argv.slice(2);
if (args.length) {
  const want = new Set(args.map(p => SITE + p.replace(/\\/g, "/").replace(/^dist\//, "").replace(/index\.html$/, "")));
  urls = urls.filter(u => want.has(u));
  if (args.some(p => p.endsWith("llms.txt"))) urls.push(SITE + "llms.txt");
} else urls.push(SITE + "llms.txt");
if (!urls.length) { console.log("გასაგზავნი გვერდი არ არის"); process.exit(0); }
for (const host of ["https://api.indexnow.org/indexnow", "https://yandex.com/indexnow", "https://www.bing.com/indexnow"]) {
  const r = await fetch(host, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: "www.imeretitour.com", key: KEY, keyLocation: `${SITE}${KEY}.txt`, urlList: urls }) });
  console.log(host, r.status, (await r.text()).slice(0, 200));
}
console.log(urls.length, "URLs");
