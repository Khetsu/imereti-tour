// ტექსტები სამ ენაზე. ერთადერთი წყარო არის public/js/script.js (T, T2, T3), რომელსაც ბრაუზერიც იყენებს,
// ამიტომ აქ ტექსტი არ მეორდება: აწყობა იმავე ობიექტებს კითხულობს.
import { text } from "./files";
import { LANGS, type Lang } from "./site";

const js = text("public/js/script.js");

// `var NAME = {…}` / `var NAME = […]` ბლოკის ამოღება script.js-დან
function grabBlock(name: string, open: "{" | "["): unknown {
  const close = open === "{" ? "}" : "]";
  const i = js.indexOf(`var ${name} = ${open}`);
  if (i < 0) throw new Error(`script.js-ში ვერ მოიძებნა: var ${name}`);
  const j = js.indexOf(open, i);
  for (let k = j, d = 0; k < js.length; k++) {
    if (js[k] === open) d++;
    else if (js[k] === close && --d === 0) return Function("return " + js.slice(j, k + 1))();
  }
  throw new Error(`script.js: ${name} ბოლომდე ვერ წავიკითხე`);
}

export type Dict = Record<string, string>;
const TT = ["T", "T2", "T3"].map(n => grabBlock(n, "{") as Partial<Record<Lang, Dict>>);
export const TX = Object.fromEntries(LANGS.map(l => [l, Object.assign({}, ...TT.map(t => t[l] || {}))])) as Record<Lang, Dict>;

// გაჩერებები: [დრო, { ka, ru, en }] — ბათუმი, ქობულეთი, ფოთი, ქუთაისი, თბილისი
export type Stop = [string, Record<Lang, string>];
export const STOPS = grabBlock("S", "[") as Stop[];
// კვირის დღეები ქართულად (კვირა = 0)
export const WK_KA = grabBlock("WK", "[") as string[];

// id-ები, რომლებსაც ბრაუზერის კოდი ეძებს ($("…")): სხვა გვერდის ბლოკიდან მხოლოდ ესენი რჩება
export const JSIDS = new Set(["public/js/script.js", "public/js/fx.js", "public/js/scene.js"].flatMap(f =>
  [...text(f).matchAll(/\$\("([A-Za-z0-9-]+)"\)/g)].map(m => m[1])));
