// ამანათების გვერდები ქალაქების მიხედვით: parcels/batumi/ … (ორივე მიმართულება ერთ გვერდზე, სამ ენაზე).
// ფასი ფიქსირებული არ არის (ამანათზეა დამოკიდებული, მფლობელი WhatsApp-ში ათანხმებს). ფაქტები იგივეა, რაც ამანათების გვერდზე (public/js/script.js: pka1, pka2, pka5, pg5a, pg5b, s1–s3),
// მისამართები რუკის ტექსტებიდან (bmA, ktA, tbA, mwA), დღეები და დრო — public/js/schedule-config.js-დან.
import { STOPS, TX } from "./i18n";
import type { Lang } from "./site";
import { CFG, days } from "./schedule";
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
      title: `ამანათი მოსკოვიდან ${kaLoc(n)} და ${kaAbl(n)} მოსკოვში ავტობუსით | იმერეთი ტური`,
      desc: `ამანათის გაგზავნა მოსკოვიდან ${kaLoc(n)} და ${kaAbl(n)} მოსკოვში ჩვენი რეგულარული ავტობუსით: გზაში დაახლოებით დღე-ნახევარი, ფასი ამანათზეა დამოკიდებული. მოგვწერეთ WhatsApp-ში ან Telegram-ში.`,
      kick: K.pc, h1: `ამანათები მოსკოვი ⇄ ${n}`,
      sub: `გაგზავნეთ ამანათი მოსკოვიდან ${kaLoc(n)} ან ${kaAbl(n)} მოსკოვში ჩვენი რეგულარული ავტობუსით. ფასი ამანათზეა დამოკიდებული — მოგვწერეთ WhatsApp-ში ან Telegram-ში.`,
      facts: [["ფასი", "შეთანხმებით"], [kaAbl(n), `${dG}, ${t}`], ["მოსკოვიდან", dR], ["გზაში", "~1,5 დღე"]],
      dirs: [
        { h: `მოსკოვიდან ${kaLoc(n)}`, li: [`ჩაბარება: ${K.mwA}, ავტობუსის გასვლისას — ${dR}.`, `მიღება: ${kaLoc(n)}, ` + (A ? `გაჩერებაზე: ${A}.` : "ავტობუსის გაჩერებაზე. ზუსტ ადგილს WhatsApp-ში ან Telegram-ში გეტყვით."), "ჩამოსვლის დროს WhatsApp-ში ან Telegram-ში გეტყვით."] },
        { h: `${kaAbl(n)} მოსკოვში`, li: [`ჩაბარება: ` + (A ? A : `${kaGen(n)} გაჩერებაზე (ადგილს WhatsApp-ში ან Telegram-ში დაგიზუსტებთ)`) + `, ავტობუსის გასვლისას — ${dG}, ${t}.`, "მიღება: მოსკოვში, მეტრო „ანინოსთან“.", "ფასს WhatsApp-ში ან Telegram-ში შეგითანხმებთ."] }],
      howH: K.how, calc: "მოთხოვნის ფორმა", rulesH: "რა არ მიიღება და როგორ შევფუთოთ",
      msg: `გამარჯობა! ამანათის გაგზავნა მინდა: მოსკოვი ⇄ ${n}.`,
      qH: "ხშირი კითხვები",
      faq: [[`რა ღირს ამანათის გაგზავნა მოსკოვიდან ${kaLoc(n)}?`, "ფასი ამანათზეა დამოკიდებული: ზომაზე, წონასა და შიგთავსზე. მოგვწერეთ WhatsApp-ში (+995 598 80 80 22) ან Telegram-ში (@imeretitour_ge), რას აგზავნით, და ფასს წინასწარ გეტყვით."],
        [`სად ჩავაბარო ამანათი ${kaLoc(n)}?`, (A ? A : `${kaGen(n)} გაჩერებაზე`) + `, ავტობუსის გასვლისას: ${dG}, ${t}-ზე. ` + (A ? "წინასწარ მოგვწერეთ WhatsApp-ში (+995 598 80 80 22) ან Telegram-ში (@imeretitour_ge)." : "ზუსტ ადგილს WhatsApp-ში ან Telegram-ში დაგიზუსტებთ: +995 598 80 80 22.")],
        ["სად ჩავაბარო ამანათი მოსკოვში?", `${K.mwA}, ავტობუსის გასვლისას: ${dR}. წინასწარ მოგვწერეთ WhatsApp-ში (+995 598 80 80 22) ან Telegram-ში (@imeretitour_ge).`],
        ["რამდენ ხანში მიდის ამანათი?", "ამანათი უახლოესი რეისით მიდის. გზაში დაახლოებით დღე-ნახევარია — დამოკიდებულია ზემო ლარსზე რიგსა და ამინდზე."],
        [`როგორ გავაგზავნო ნივთები რუსეთიდან საქართველოში და საქართველოდან რუსეთში?`, `ნივთებს, ისევე როგორც ამანათს, ჩვენი ავტობუსი ატარებს ორივე მიმართულებით: შეფუთეთ და ჩაგვაბარეთ გაჩერებაზე ავტობუსის გასვლისას, ადრესატი იღებს დანიშნულების ადგილას. ფასს ამანათის მიხედვით წინასწარ შეგითანხმებთ WhatsApp-ში ან Telegram-ში (@imeretitour_ge).`],
        ["მიგაქვთ ამანათი სახლამდე (კურიერით)?", "არა, ეს კურიერული მიტანა არ არის: ამანათი ავტობუსით მიდის გაჩერებიდან გაჩერებამდე და ადრესატი თავად იღებს ავტობუსის გაჩერებაზე."],
        [K.pkq5, K.pka5]],
      oH: "ამანათები სხვა ქალაქებში", other: o => `მოსკოვი ⇄ ${o.n.ka}`, busH: "ავტობუსი"
    };
  },
  ru: c => {
    const n = c.n.ru, A = addr(c, "ru"), K = TX.ru, t = c.time!, dG = days("ge", "ru", t), dR = days("ru", "ru");
    return {
      title: `Посылка из Москвы в ${n} и из ${n} в Москву автобусом | Имерети Тур`,
      desc: `Отправить посылку из Москвы в ${n} или из ${n} в Москву нашим регулярным автобусом: в пути около полутора суток, цена зависит от посылки. Заявка в WhatsApp или Telegram.`,
      kick: K.pc, h1: `Посылки Москва ⇄ ${n}`,
      sub: `Отправьте посылку из Москвы в ${n} или из ${n} в Москву нашим регулярным автобусом. Цена зависит от посылки — напишите нам в WhatsApp или Telegram.`,
      facts: [["Цена", "по договорённости"], [`Из ${n}`, `${dG}, ${t}`], ["Из Москвы", dR], ["В пути", "~1,5 суток"]],
      dirs: [
        { h: `Из Москвы в ${n}`, li: [`Сдать: ${K.mwA}, к отправлению автобуса — ${dR}.`, `Получить: в ${n}, ` + (A ? `на остановке: ${A}.` : "на остановке автобуса. Точное место подскажем в WhatsApp или Telegram."), "Время прибытия подскажем в WhatsApp или Telegram."] },
        { h: `Из ${n} в Москву`, li: [`Сдать: ` + (A ? A : `в ${n}, на остановке автобуса (место уточним в WhatsApp или Telegram)`) + `, к отправлению автобуса — ${dG}, ${t}.`, "Получить: в Москве, у метро «Аннино».", "Цену согласуем в WhatsApp или Telegram."] }],
      howH: K.how, calc: "Заявка на посылку", rulesH: "Что нельзя отправить и как упаковать",
      msg: `Здравствуйте! Хочу отправить посылку: Москва ⇄ ${n}.`,
      qH: "Частые вопросы",
      faq: [[`Сколько стоит отправить посылку из Москвы в ${n}?`, "Цена зависит от посылки: размера, веса и содержимого. Напишите в WhatsApp (+995 598 80 80 22) или Telegram (@imeretitour_ge), что отправляете, — назовём цену заранее."],
        [`Где сдать посылку в ${n}?`, (A ? cap(A) : `На остановке нашего автобуса в ${n}`) + `, к отправлению автобуса: ${dG}, в ${t}. ` + (A ? "Заранее напишите нам в WhatsApp (+995 598 80 80 22) или Telegram (@imeretitour_ge)." : "Точное место подскажем в WhatsApp (+995 598 80 80 22) или Telegram (@imeretitour_ge).")],
        ["Где сдать посылку в Москве?", `${cap(K.mwA)}, к отправлению автобуса: ${dR}. Заранее напишите нам в WhatsApp (+995 598 80 80 22) или Telegram (@imeretitour_ge).`],
        ["Сколько идёт посылка?", "Посылка едет ближайшим рейсом, в пути около полутора суток — зависит от очереди на Верхнем Ларсе и погоды."],
        ["Как отправить вещи в Грузию из России (и из Грузии в Россию)?", "Вещи, как и посылку, везёт наш автобус в обе стороны: упакуйте и сдайте на остановке к отправлению автобуса, получатель заберёт в пункте назначения. Цену согласуем заранее в WhatsApp или Telegram (@imeretitour_ge) — она зависит от посылки."],
        ["Это доставка до двери, курьером?", "Нет, это не курьерская доставка: посылка едет автобусом от остановки до остановки, а получатель сам забирает её на остановке автобуса."],
        [K.pkq5, K.pka5]],
      oH: "Посылки в другие города", other: o => `Москва ⇄ ${o.n.ru}`, busH: "Автобус"
    };
  },
  en: c => {
    const n = c.n.en, A = addr(c, "en"), K = TX.en, t = c.time!, dG = days("ge", "en", t), dR = days("ru", "en");
    return {
      title: `Parcels Moscow — ${n} and ${n} — Moscow by bus | Imereti Tour`,
      desc: `Send a parcel from Moscow to ${n} or from ${n} to Moscow on our regular bus: about a day and a half on the road, the price depends on the parcel. Message us on WhatsApp or Telegram.`,
      kick: K.pc, h1: `Parcels Moscow ⇄ ${n}`,
      sub: `Send a parcel from Moscow to ${n} or from ${n} to Moscow on our regular bus. The price depends on the parcel — message us on WhatsApp or Telegram.`,
      facts: [["Price", "on request"], [`From ${n}`, `${dG}, ${t}`], ["From Moscow", dR], ["On the road", "~1.5 days"]],
      dirs: [
        { h: `Moscow to ${n}`, li: [`Drop-off: ${K.mwA}, when the bus departs — ${dR}.`, `Pick-up: in ${n}, ` + (A ? `at the stop: ${A}.` : "at the bus stop. We confirm the exact place on WhatsApp or Telegram."), "We tell you the arrival time on WhatsApp or Telegram."] },
        { h: `${n} to Moscow`, li: [`Drop-off: ` + (A ? A : `in ${n}, at the bus stop (we confirm the place on WhatsApp or Telegram)`) + `, when the bus departs — ${dG}, ${t}.`, "Pick-up: in Moscow, at Annino metro.", "Price agreed on WhatsApp or Telegram."] }],
      howH: K.how, calc: "Parcel request form", rulesH: "What is not accepted and how to pack",
      msg: `Hello! I would like to send a parcel: Moscow ⇄ ${n}.`,
      qH: "FAQ",
      faq: [[`How much does it cost to send a parcel from Moscow to ${n}?`, "The price depends on the parcel: its size, weight and contents. Tell us on WhatsApp (+995 598 80 80 22) or Telegram (@imeretitour_ge) what you are sending and we will quote you in advance."],
        [`Where do I hand over a parcel in ${n}?`, (A ? cap(A) : `At our bus stop in ${n}`) + `, when the bus departs: ${dG}, at ${t}. ` + (A ? "Message us on WhatsApp or Telegram first: +995 598 80 80 22." : "We confirm the exact place on WhatsApp (+995 598 80 80 22) or Telegram (@imeretitour_ge).")],
        ["Where do I hand over a parcel in Moscow?", `${cap(K.mwA)}, when the bus departs: ${dR}. Message us on WhatsApp or Telegram first: +995 598 80 80 22.`],
        ["How long does a parcel take?", "It goes on the next trip and takes about a day and a half — depending on the queue at Upper Lars and the weather."],
        ["How do I send belongings from Russia to Georgia (or from Georgia to Russia)?", "Our bus carries belongings, like parcels, both ways: pack them and hand them over at the stop when the bus leaves; the recipient collects them at the destination. We agree the price in advance on WhatsApp or Telegram (@imeretitour_ge) — it depends on the parcel."],
        ["Is it door-to-door courier delivery?", "No: the parcel travels by bus from stop to stop and the recipient collects it at the bus stop."],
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
