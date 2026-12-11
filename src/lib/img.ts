// ფოტოს ატრიბუტები: src (ორიგინალი), srcset (პატარა ასლები public/images/r/-დან), sizes და ზომა.
// sizes ეუბნება ბრაუზერს, რა სიგანით ჩანს ფოტო ეკრანზე, და ბრაუზერი ირჩევს ყველაზე პატარა საკმარის ასლს.
// ციფრები გაზომილია CSS-დან (style.css, fx.css): თუ გალერეის განლაგება შეიცვლება, აქაც შეცვალე.
// ასლები და images.json იქმნება ბრძანებით: npm run images
import IM from "../data/images.json";

export type PhotoCtx = "win" | "ring" | "pgal" | "gal" | "big";

const MAN: Record<string, { w: number; h: number; v: number[] }> = IM;
const r = (x: number) => Math.round(x);

// object-fit: cover-ის დროს ფოტო ჩარჩოზე განიერი ჩანს, თუ ჩარჩოზე უფრო „წაგრძელებულია“
// (k-ჯერ). box = ჩარჩოს სიმაღლე / სიგანე.
const cover = (a: number, box: number) => Math.max(1, a * box);

function sizesOf(ctx: PhotoCtx, a: number): string {
  switch (ctx) {
    case "win": { // .win: ტელეფონზე 78vw, სხვაგან clamp(220px, 28vw, 360px); ჩარჩო 3:4
      const k = cover(a, 4 / 3);
      return `(max-width: 759px) ${r(78 * k)}vw, (max-width: 1285px) ${r(28 * k)}vw, ${r(360 * k)}px`;
    }
    case "ring": { // .ring: clamp(190px, 24vw, 280px); ჩარჩო 3:4
      const k = cover(a, 4 / 3);
      return `(max-width: 791px) ${r(190 * k)}px, (max-width: 1166px) ${r(24 * k)}vw, ${r(280 * k)}px`;
    }
    case "pgal": // .pgal: 2 / 3 / 4 სვეტი, ფოტო თავისი პროპორციით
      return "(max-width: 759px) 50vw, (max-width: 1099px) 33vw, 275px";
    case "gal": { // .gal: 2 სვეტი, 760px-დან 4; ჩარჩო 3:4
      const k = cover(a, 4 / 3);
      return `(max-width: 759px) ${r(50 * k)}vw, (max-width: 1171px) ${r(25 * k)}vw, ${r(278 * k)}px`;
    }
    case "big": // .gal figure.big: ტელეფონზე მთელი სიგანე (3:2), კომპიუტერზე 2 სვეტი (≈566×424)
      return `(max-width: 759px) ${r(100 * cover(a, 2 / 3))}vw, ${r(566 * cover(a, 424 / 566))}px`;
  }
}

// one = true: მხოლოდ ორიგინალი (მაგ. Hero-ს ფოტო, რომელიც გვერდზე უკვე ჩამოტვირთულია)
export function photoAttrs(B: string, file: string, ctx: PhotoCtx, one = false) {
  const src = B + "images/real/" + file + ".webp";
  const m = MAN[file];
  if (!m) return { src };
  const base = { src, width: m.w, height: m.h };
  if (one || !m.v.length) return base;
  const srcset = m.v.map(x => `${B}images/r/${file}-${x}.webp ${x}w`).concat(`${src} ${m.w}w`).join(", ");
  return { ...base, srcset, sizes: sizesOf(ctx, m.w / m.h) };
}

// შიდა გვერდის ზედა ფოტო ტელეფონზე (--ph, მუქი ფენის ქვეშ ჩანს): 640–800px ასლი, თუ არსებობს (თორემ ორიგინალი).
// path: "images/real/<ფაილი>.webp" (slim.ts-ის phOf()). აბრუნებს იმავე სახის მისამართს.
export function phMobile(path: string): string {
  const m = path.match(/^images\/real\/(.+)\.webp$/), e = m && MAN[m[1]];
  if (!e) return path;
  const w = Math.max(0, ...e.v.filter(x => x >= 640 && x <= 800)); // 640-ზე პატარა ასლი ზედმეტად დაბლდება
  return w ? `images/r/${m![1]}-${w}.webp` : path;
}
