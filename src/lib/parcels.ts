// ამანათების გვერდები ქალაქების მიხედვით: parcels/batumi/ … (ორივე მიმართულება ერთ გვერდზე, სამ ენაზე).
// ფაქტები იგივეა, რაც ამანათების გვერდზე (public/js/script.js: pka1, pka2, pka5, pg5a, pg5b, s1–s3),
// მისამართები რუკის ტექსტებიდან (bmA, ktA, tbA, mwA), დღეები და დრო — public/js/schedule-config.js-დან.
import { STOPS, TX } from "./i18n";
import type { Lang } from "./site";
import { CFG, KG, days } from "./schedule";
import type { City, Faq } from "./routes";

export const PCITY: City[] = STOPS.map((s, i) => ({ i, pc: true, slug: s[1].en.toLowerCase(), n: s[1], time: CFG.stops[i] || s[0] }));

// გაჩერების მისამართი (ტექსტის გასაღები): ბათუმი, ქუთაისი, თბილისი. ფოთსა და ქობულეთში ადგილს WhatsApp-ში ვაზუსტებთ.
const ADDR: Record<number, string> = { 0: "bmA", 3: "ktA", 4: "tbA" };
const addr = (c: City, l: Lang) => (ADDR[c.i] ? TX[l][ADDR[c.i]] : "");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export interface ParcelText {
  title: string; desc: string; kick: string; h1: string; sub: string;
  facts: [string, string][]; dirs: { h: string; li: string[] }[];
  howH: string; calc: string; rulesH: string; msg: string;
  qH: string; faq: Faq[]; oH: string; other: (o: City) => string; busH: string;
}

const kaAbl = (n: string) => n + "დან", kaLoc = (n: string) => n.replace(/ი$/, "") + "ში", kaGen = (n: string) => n.replace(/ი$/, "") + "ის";

export const PT: Record<Lang, (c: City) => ParcelText> = {
  ka: c => {
    const n = c.n.ka, A = addr(c, "ka"), K = TX.ka, t = c.time!, dG = days("ge", "ka", t), dR = days("ru", "ka");
    return {
      title: `ამანათი მოსკოვიდან ${kaLoc(n)} და ${kaAbl(n)} მოსკოვში — ${KG} ₾/კგ | იმერეთი ტური`,
      desc: `ამანათის გაგზავნა მოსკოვიდან ${kaLoc(n)} და ${kaAbl(n)} მოსკოვში ჩვენი რეგულარული ავტობუსით: ${KG} ლარი 1 კგ, გზაში დაახლოებით დღე-ნახევარი. მოგვწერეთ WhatsApp-ში.`,
      kick: K.pc, h1: `ამანათები მოსკოვი ⇄ ${n}`,
      sub: `გაგზავნეთ ამანათი მოსკოვიდან ${kaLoc(n)} ან ${kaAbl(n)} მოსკოვში ჩვენი რეგულარული ავტობუსით — ${KG} ლარი 1 კგ.`,
      facts: [["ფასი", `${KG} ₾ 1 კგ`], [kaAbl(n), `${dG}, ${t}`], ["მოსკოვიდან", dR], ["გზაში", "~1,5 დღე"]],
      dirs: [
        { h: `მოსკოვიდან ${kaLoc(n)}`, li: [`ჩაბარება: ${K.mwA}, ავტობუსის გასვლისას — ${dR}.`, `მიღება: ${kaLoc(n)}, ` + (A ? `გაჩერებაზე: ${A}.` : "ავტობუსის გაჩერებაზე. ზუსტ ადგილს WhatsApp-ში გეტყვით."), "ჩამოსვლის დროს WhatsApp-ში გეტყვით."] },
        { h: `${kaAbl(n)} მოსკოვში`, li: [`ჩაბარება: ` + (A ? A : `${kaGen(n)} გაჩერებაზე (ადგილს WhatsApp-ში დაგიზუსტებთ)`) + `, ავტობუსის გასვლისას — ${dG}, ${t}.`, "მიღება: მოსკოვში, მეტრო „ანინოსთან“.", `ფასი: ${KG} ლარი 1 კგ.`] }],
      howH: K.how, calc: "ფასის გამოთვლა წონით", rulesH: "რა არ მიიღება და როგორ შევფუთოთ",
      msg: `გამარჯობა! ამანათის გაგზავნა მინდა: მოსკოვი ⇄ ${n}.`,
      qH: "ხშირი კითხვები",
      faq: [[`რა ღირს ამანათის გაგზავნა მოსკოვიდან ${kaLoc(n)}?`, `${KG} ლარი 1 კგ, ამდენივე ${kaAbl(n)} მოსკოვში. დიდ ან არასტანდარტულ ამანათზე ფასს წინასწარ შეგითანხმებთ WhatsApp-ში.`],
        [`სად ჩავაბარო ამანათი ${kaLoc(n)}?`, (A ? A : `${kaGen(n)} გაჩერებაზე`) + `, ავტობუსის გასვლისას: ${dG}, ${t}-ზე. ` + (A ? "წინასწარ მოგვწერეთ WhatsApp-ში: +995 598 80 80 22." : "ზუსტ ადგილს WhatsApp-ში დაგიზუსტებთ: +995 598 80 80 22.")],
        ["სად ჩავაბარო ამანათი მოსკოვში?", `${K.mwA}, ავტობუსის გასვლისას: ${dR}. წინასწარ მოგვწერეთ WhatsApp-ში: +995 598 80 80 22.`],
        ["რამდენ ხანში მიდის ამანათი?", "ამანათი უახლოესი რეისით მიდის. გზაში დაახლოებით დღე-ნახევარია — დამოკიდებულია ზემო ლარსზე რიგსა და ამინდზე."],
        [K.pkq5, K.pka5]],
      oH: "ამანათები სხვა ქალაქებში", other: o => `მოსკოვი ⇄ ${o.n.ka}`, busH: "ავტობუსი"
    };
  },
  ru: c => {
    const n = c.n.ru, A = addr(c, "ru"), K = TX.ru, t = c.time!, dG = days("ge", "ru", t), dR = days("ru", "ru");
    return {
      title: `Посылка из Москвы в ${n} и из ${n} в Москву — ${KG} ₾/кг | Имерети Тур`,
      desc: `Отправить посылку из Москвы в ${n} или из ${n} в Москву нашим регулярным автобусом: ${KG} лари за кг, в пути около полутора суток. Заявка в WhatsApp.`,
      kick: K.pc, h1: `Посылки Москва ⇄ ${n}`,
      sub: `Отправьте посылку из Москвы в ${n} или из ${n} в Москву нашим регулярным автобусом — ${KG} лари за кг.`,
      facts: [["Цена", `${KG} ₾ за кг`], [`Из ${n}`, `${dG}, ${t}`], ["Из Москвы", dR], ["В пути", "~1,5 суток"]],
      dirs: [
        { h: `Из Москвы в ${n}`, li: [`Сдать: ${K.mwA}, к отправлению автобуса — ${dR}.`, `Получить: в ${n}, ` + (A ? `на остановке: ${A}.` : "на остановке автобуса. Точное место подскажем в WhatsApp."), "Время прибытия подскажем в WhatsApp."] },
        { h: `Из ${n} в Москву`, li: [`Сдать: ` + (A ? A : `в ${n}, на остановке автобуса (место уточним в WhatsApp)`) + `, к отправлению автобуса — ${dG}, ${t}.`, "Получить: в Москве, у метро «Аннино».", `Цена: ${KG} лари за кг.`] }],
      howH: K.how, calc: "Рассчитать цену по весу", rulesH: "Что нельзя отправить и как упаковать",
      msg: `Здравствуйте! Хочу отправить посылку: Москва ⇄ ${n}.`,
      qH: "Частые вопросы",
      faq: [[`Сколько стоит отправить посылку из Москвы в ${n}?`, `${KG} лари за 1 кг, столько же из ${n} в Москву. Цену крупной или нестандартной посылки согласуем заранее в WhatsApp.`],
        [`Где сдать посылку в ${n}?`, (A ? cap(A) : `На остановке нашего автобуса в ${n}`) + `, к отправлению автобуса: ${dG}, в ${t}. ` + (A ? "Заранее напишите нам в WhatsApp: +995 598 80 80 22." : "Точное место подскажем в WhatsApp: +995 598 80 80 22.")],
        ["Где сдать посылку в Москве?", `${cap(K.mwA)}, к отправлению автобуса: ${dR}. Заранее напишите нам в WhatsApp: +995 598 80 80 22.`],
        ["Сколько идёт посылка?", "Посылка едет ближайшим рейсом, в пути около полутора суток — зависит от очереди на Верхнем Ларсе и погоды."],
        [K.pkq5, K.pka5]],
      oH: "Посылки в другие города", other: o => `Москва ⇄ ${o.n.ru}`, busH: "Автобус"
    };
  },
  en: c => {
    const n = c.n.en, A = addr(c, "en"), K = TX.en, t = c.time!, dG = days("ge", "en", t), dR = days("ru", "en");
    return {
      title: `Parcels Moscow — ${n} and ${n} — Moscow by bus — ${KG} GEL/kg | Imereti Tour`,
      desc: `Send a parcel from Moscow to ${n} or from ${n} to Moscow on our regular bus: ${KG} GEL per kg, about a day and a half on the road. Message us on WhatsApp.`,
      kick: K.pc, h1: `Parcels Moscow ⇄ ${n}`,
      sub: `Send a parcel from Moscow to ${n} or from ${n} to Moscow on our regular bus — ${KG} GEL per kg.`,
      facts: [["Price", `${KG} GEL per kg`], [`From ${n}`, `${dG}, ${t}`], ["From Moscow", dR], ["On the road", "~1.5 days"]],
      dirs: [
        { h: `Moscow to ${n}`, li: [`Drop-off: ${K.mwA}, when the bus departs — ${dR}.`, `Pick-up: in ${n}, ` + (A ? `at the stop: ${A}.` : "at the bus stop. We confirm the exact place on WhatsApp."), "We tell you the arrival time on WhatsApp."] },
        { h: `${n} to Moscow`, li: [`Drop-off: ` + (A ? A : `in ${n}, at the bus stop (we confirm the place on WhatsApp)`) + `, when the bus departs — ${dG}, ${t}.`, "Pick-up: in Moscow, at Annino metro.", `Price: ${KG} GEL per kg.`] }],
      howH: K.how, calc: "Price by weight", rulesH: "What is not accepted and how to pack",
      msg: `Hello! I would like to send a parcel: Moscow ⇄ ${n}.`,
      qH: "FAQ",
      faq: [[`How much does it cost to send a parcel from Moscow to ${n}?`, `${KG} GEL per 1 kg, the same from ${n} to Moscow. For large or unusual parcels we agree the price in advance on WhatsApp.`],
        [`Where do I hand over a parcel in ${n}?`, (A ? cap(A) : `At our bus stop in ${n}`) + `, when the bus departs: ${dG}, at ${t}. ` + (A ? "Message us on WhatsApp first: +995 598 80 80 22." : "We confirm the exact place on WhatsApp: +995 598 80 80 22.")],
        ["Where do I hand over a parcel in Moscow?", `${cap(K.mwA)}, when the bus departs: ${dR}. Message us on WhatsApp first: +995 598 80 80 22.`],
        ["How long does a parcel take?", "It goes on the next trip and takes about a day and a half — depending on the queue at Upper Lars and the weather."],
        [K.pkq5, K.pka5]],
      oH: "Parcels to other cities", other: o => `Moscow ⇄ ${o.n.en}`, busH: "Bus"
    };
  }
};

// ამანათების გვერდზე და ქალაქის ავტობუსის გვერდზე: ბმულები ამ გვერდებზე
export const PLINK: Record<Lang, { h: string; more: (n: string) => string }> = {
  ka: { h: "ამანათები ქალაქების მიხედვით", more: n => `ამანათები მოსკოვი ⇄ ${n}: სად ჩავაბაროთ და მივიღოთ` },
  ru: { h: "Посылки по городам", more: n => `Посылки Москва ⇄ ${n}: где сдать и получить` },
  en: { h: "Parcels by city", more: n => `Parcels Moscow ⇄ ${n}: drop-off and pick-up` }
};
