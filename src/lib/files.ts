// ფაილების კითხვა აწყობისას. ყველა ფაილი LF-ით იკითხება, რომ Windows-ზეც და GitHub/Cloudflare-ზეც
// აწყობამ ერთი და იგივე შედეგი მოგვცეს. ფაილი თუ არ არსებობს, აწყობა ჩერდება (ჩუმად არ გაფუჭდება).
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

// აწყობა ყოველთვის პროექტის მთავარი საქაღალდიდან ეშვება (npm run build)
export const ROOT = process.cwd();

export function text(file: string): string {
  const p = join(ROOT, file);
  if (!existsSync(p)) throw new Error("ფაილი ვერ მოიძებნა: " + file);
  return readFileSync(p, "utf8").replace(/\r\n/g, "\n");
}

// საიტის ფაილის (public/-ში) ვერსია ?v=…: ცვლილების შემდეგ ბრაუზერი ძველს ქეშიდან აღარ აიღებს
const VER = new Map<string, string>();
export function ver(publicFile: string): string {
  let v = VER.get(publicFile);
  if (!v) {
    v = createHash("md5").update(text("public/" + publicFile)).digest("hex").slice(0, 8);
    VER.set(publicFile, v);
  }
  return v;
}

// შესამოწმებლად: BUILD_NOW=2026-12-11T12:00:00Z npm run build — „დღევანდელი“ თარიღი ფიქსირდება
export const NOW = process.env.BUILD_NOW ? Date.parse(process.env.BUILD_NOW) : Date.now();
export const TODAY = new Date(NOW + 4 * 3600e3).toISOString().slice(0, 10); // თბილისის დრო
