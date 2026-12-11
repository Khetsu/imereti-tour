// ფოტოების პატარა ასლები (ტელეფონისთვის): public/images/real/*.webp → public/images/r/<სახელი>-480/640/800/960.webp
// და src/data/images.json (თითო ფოტოს ზომა და რომელი ასლები არსებობს). ბრაუზერი თავად ირჩევს საჭირო ზომას (srcset).
// გაშვება: npm run images — ახალი ან შეცვლილი ფოტოს დამატების შემდეგ. შედეგი ინახება რეპოზიტორიაში
// (აწყობა ფოტოებს არ ამუშავებს, ამიტომ GitHub-ის რობოტი ყოველ ჯერზე ახალ ფაილებს არ ქმნის).
import sharp from "sharp";
import { readdirSync, statSync, existsSync, mkdirSync, writeFileSync, readFileSync, unlinkSync } from "node:fs";

const SRC = "public/images/real", OUT = "public/images/r", MAN = "src/data/images.json";
const WIDTHS = [480, 640, 800, 960];
const QUALITY = 76;

mkdirSync(OUT, { recursive: true });
const old = existsSync(MAN) ? JSON.parse(readFileSync(MAN, "utf8")) : {};
const man = {};
let made = 0;
for (const f of readdirSync(SRC).filter(f => f.endsWith(".webp")).sort()) {
  const name = f.slice(0, -5), src = `${SRC}/${f}`;
  const { width: w, height: h } = await sharp(src).metadata();
  const v = WIDTHS.filter(x => x < w * 0.9); // ორიგინალზე თითქმის თანაბარი ასლი აზრს მოკლებულია
  for (const x of v) {
    const out = `${OUT}/${name}-${x}.webp`;
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs && old[name]?.w === w) continue;
    await sharp(src).resize({ width: x }).webp({ quality: QUALITY, effort: 6 }).toFile(out);
    made++;
  }
  man[name] = { w, h, v };
}
// წაშლილი ფოტოების ძველი ასლები
for (const f of readdirSync(OUT)) {
  const m = f.match(/^(.+)-(\d+)\.webp$/);
  if (!m || !man[m[1]]?.v.includes(+m[2])) { unlinkSync(`${OUT}/${f}`); console.log("წაიშალა:", f); }
}
writeFileSync(MAN, JSON.stringify(man, null, 1) + "\n");
console.log(`${Object.keys(man).length} ფოტო, ახალი ასლი: ${made}`);
