// ქალაქების გვერდები: bus/batumi-moscow/ … და საპირისპირო bus/moscow-batumi/ … (თითო გაჩერებაზე, სამ ენაზე).
// გაჩერებები public/js/script.js-დან (S), დრო/დღეები/ფასი public/js/schedule-config.js-დან.
import { text } from "./files";
import { TX, STOPS } from "./i18n";
import { esc, type Lang } from "./site";
import { CFG, RUB, price, priceR, PR, KG, days, nextDates, dayLabel, dateList, wdays } from "./schedule";

export interface City { i: number; slug: string; n: Record<Lang, string>; time?: string; rev?: boolean }
export type Faq = [string, string];
export interface RouteText {
  title: string; desc: string; kick: string; h1: string; sub: string;
  fT?: string; fS?: string; start?: string; fD: string; fP: string; fE: string; end: string;
  rH: string; wH: string; li: string[]; cta: string; sch: string; qH: string; oH: string;
  faq: (Faq | "")[]; msg: string; other: (o: City) => string; back?: string;
}

// გაჩერებების რუკები (თბილისი, მოსკოვი …)
const MAPS = text("src/data/maps.html");

export const CITY: City[] = STOPS.map((s, i) => ({ i, slug: s[1].en.toLowerCase() + "-moscow", n: s[1], time: CFG.stops[i] || s[0] }));
const kaAbl = (n: string) => n + "დან", kaLoc = (n: string) => n.replace(/ი$/, "") + "ში";
export const RT: Record<Lang, (c: City) => RouteText> = {
  ka: c => ({
    title: `${c.n.ka} მოსკოვი ავტობუსი — ბილეთები, ფასი, განრიგი | იმერეთი ტური`,
    desc: `ავტობუსი ${kaAbl(c.n.ka)} მოსკოვამდე: გასვლა ${days("ge", "ka", c.time)}, ${c.time}.${price ? " ბილეთი " + price + "." : ""} გზაში ~1,5 დღე, 30 კგ ბარგი უფასოა. დაჯავშნე ონლაინ.`,
    kick: "ავტობუსი", h1: `${c.n.ka} — მოსკოვი`, sub: `რეგულარული რეისი ${kaAbl(c.n.ka)} მოსკოვამდე, ზემო ლარსის გავლით. დაჯავშნე ადგილი 1 წუთში.`,
    fT: "გასვლა", fD: "დღეები", fP: "ფასი", fE: "ფინიში", end: "მოსკოვი, მეტრო „ანინო“",
    rH: "მარშრუტი", wH: "რატომ ჩვენთან",
    li: ["კომფორტული ავტობუსები: კონდიციონერი, Wi-Fi, USB დამტენი", "დაჯავშნა 1 წუთში, რეგისტრაციის გარეშე", "ჯავშნისთვის საკმარისია 25% წინასწარ", "ამანათების გადაზიდვა ორივე მიმართულებით"],
    cta: "დაჯავშნა", sch: "სრული განრიგი", qH: "ხშირი კითხვები", oH: "სხვა ქალაქებიდან",
    faq: [[`როდის გადის ავტობუსი ${kaAbl(c.n.ka)} მოსკოვში?`, `${days("ge", "ka", c.time)}, ${c.time}-ზე (საქართველოს დროით). ზუსტი თარიღები იხილეთ განრიგში.`],
      price && [`რა ღირს ბილეთი ${kaAbl(c.n.ka)} მოსკოვამდე?`, `${price} ერთ ადგილზე. დაჯავშნისას საკმარისია 25% წინასწარ.`],
      [`არის რეისი უკან, მოსკოვიდან ${kaLoc(c.n.ka)}?`, `დიახ. მოსკოვიდან გასვლა: ${days("ru", "ka")}.`],
      ["რამდენ ხანს გრძელდება მგზავრობა?", "დაახლოებით დღე-ნახევარი — დამოკიდებულია ზემო ლარსზე რიგსა და ამინდზე. 30 კგ ბარგი უფასოა, დამატებით — 10 ლარი/კგ."],
      ["როგორ დავჯავშნო?", "აირჩიეთ თარიღი და გაჩერება საიტზე და გაგზავნეთ ჯავშანი WhatsApp-ში, ან დაგვირეკეთ: +995 598 80 80 22."]],
    msg: `გამარჯობა! მინდა ადგილის დაჯავშნა: ${c.n.ka} → მოსკოვი.`, other: o => `${o.n.ka} — მოსკოვი`
  }),
  ru: c => ({
    title: `Автобус ${c.n.ru} — Москва: расписание, цена, билеты | Имерети Тур`,
    desc: `Автобус из ${c.n.ru} в Москву: отправление ${days("ge", "ru", c.time)} в ${c.time}.${price ? " Цена " + price + "." : ""} В пути ~1,5 суток, 30 кг багажа бесплатно. Обратно из Москвы: ${days("ru", "ru")}. Бронирование онлайн.`,
    kick: "Автобус", h1: `${c.n.ru} — Москва`, sub: `Регулярный рейс из ${c.n.ru} в Москву через Верхний Ларс. Бронирование за 1 минуту.`,
    fT: "Отправление", fD: "Дни", fP: "Цена", fE: "Финиш", end: "Москва, метро «Аннино»",
    rH: "Маршрут", wH: "Почему мы",
    li: ["Комфортные автобусы: кондиционер, Wi-Fi, USB-зарядка", "Бронирование за 1 минуту, без регистрации", "Для брони достаточно 25% предоплаты", "Доставка посылок в обе стороны"],
    cta: "Забронировать", sch: "Всё расписание", qH: "Частые вопросы", oH: "Из других городов",
    faq: [[`Когда отправляется автобус из ${c.n.ru} в Москву?`, `${days("ge", "ru", c.time)}, в ${c.time} (по грузинскому времени). Точные даты смотрите в расписании.`],
      price && [`Сколько стоит билет из ${c.n.ru} до Москвы?`, `${price} за место. Для бронирования достаточно 25% предоплаты.`],
      [`Есть ли обратный рейс из Москвы в ${c.n.ru}?`, `Да. Отправление из Москвы: ${days("ru", "ru")}.`],
      ["Сколько ехать до Москвы?", "Около полутора суток — зависит от очереди на Верхнем Ларсе и погоды. 30 кг багажа — бесплатно, сверх нормы — 10 лари/кг."],
      ["Как забронировать?", "Выберите дату и остановку на сайте и отправьте заявку в WhatsApp или позвоните: +995 598 80 80 22."]],
    msg: `Здравствуйте! Хочу забронировать место: ${c.n.ru} → Москва.`, other: o => `${o.n.ru} — Москва`
  }),
  en: c => ({
    title: `${c.n.en} — Moscow bus: schedule, price, tickets | Imereti Tour`,
    desc: `Bus from ${c.n.en} to Moscow: departures ${days("ge", "en", c.time)} at ${c.time}.${price ? " Ticket " + price + "." : ""} About 1.5 days, 30 kg luggage free. Book online.`,
    kick: "Bus", h1: `${c.n.en} — Moscow`, sub: `Regular bus from ${c.n.en} to Moscow via Upper Lars. Book a seat in 1 minute.`,
    fT: "Departure", fD: "Days", fP: "Price", fE: "Finish", end: "Moscow, Annino metro",
    rH: "Route", wH: "Why us",
    li: ["Comfortable coaches: air conditioning, Wi-Fi, USB charging", "Book in 1 minute, no sign-up", "Only 25% prepayment to book", "Parcel delivery both ways"],
    cta: "Book a seat", sch: "Full schedule", qH: "FAQ", oH: "From other cities",
    faq: [[`When does the bus from ${c.n.en} to Moscow leave?`, `${days("ge", "en", c.time)} at ${c.time} (Georgia time). See the schedule for exact dates.`],
      price && [`How much is a ticket from ${c.n.en} to Moscow?`, `${price} per seat. Only 25% prepayment to book.`],
      [`Is there a return trip from Moscow to ${c.n.en}?`, `Yes. Departures from Moscow: ${days("ru", "en")}.`],
      ["How long is the trip to Moscow?", "About a day and a half — depends on the queue at Upper Lars and the weather. 30 kg of luggage free, extra — 10 GEL/kg."],
      ["How do I book?", "Pick a date and stop on the website and send the request on WhatsApp, or call +995 598 80 80 22."]],
    msg: `Hello! I would like to book a seat: ${c.n.en} → Moscow.`, other: o => `${o.n.en} — Moscow`
  })
};
export const CITYR: City[] = STOPS.map((s, i) => ({ i, rev: true, slug: "moscow-" + s[1].en.toLowerCase(), n: s[1] }));
export const RTR: Record<Lang, (c: City) => RouteText> = {
  ka: c => ({
    title: `მოსკოვი ${c.n.ka} ავტობუსი — ბილეთი, ფასი, განრიგი | იმერეთი ტური`,
    desc: `ავტობუსი მოსკოვიდან ${kaLoc(c.n.ka)}: გასვლა ${days("ru", "ka")}, მეტრო „ანინოსთან“.${priceR ? " ბილეთი " + priceR + "." : ""} 30 კგ ბარგი უფასოა. დაჯავშნე ონლაინ 1 წუთში.`,
    kick: "ავტობუსი", h1: `მოსკოვი — ${c.n.ka}`, sub: `რეგულარული რეისი მოსკოვიდან ${kaLoc(c.n.ka)}, ზემო ლარსის გავლით. დაჯავშნე ადგილი 1 წუთში.`,
    fS: "გასვლა", start: "მოსკოვი, მეტრო „ანინო“", fD: "დღეები", fP: "ფასი", fE: "ჩამოსვლა", end: c.n.ka,
    rH: "მარშრუტი", wH: "რატომ ჩვენთან",
    li: ["კომფორტული ავტობუსები: კონდიციონერი, Wi-Fi, USB დამტენი", "30 კგ ბარგი უფასოა", "დაჯავშნა 1 წუთში, რეგისტრაციის გარეშე", "ამანათები მოსკოვიდან საქართველოში — 10 ₾/კგ"],
    cta: "დაჯავშნა", sch: "სრული განრიგი", qH: "ხშირი კითხვები", oH: "სხვა მიმართულებები",
    faq: [[`როდის გადის ავტობუსი მოსკოვიდან ${kaLoc(c.n.ka)}?`, `${days("ru", "ka")}. გასვლა მეტრო „ანინოსთან“ (МКАД 33 км). ზუსტი თარიღები იხილეთ განრიგში.`],
      priceR && [`რა ღირს ბილეთი მოსკოვიდან ${kaLoc(c.n.ka)}?`, `${priceR} ერთ ადგილზე. დაჯავშნისას საკმარისია 25% წინასწარ.`],
      ["რამდენ ხანს გრძელდება მგზავრობა?", "დაახლოებით დღე-ნახევარი — დამოკიდებულია ზემო ლარსზე რიგსა და ამინდზე. 30 კგ ბარგი უფასოა, დამატებით — 10 ლარი/კგ."],
      [`შემიძლია ამანათის გაგზავნა მოსკოვიდან ${kaLoc(c.n.ka)}?`, "დიახ, 10 ლარი 1 კგ. ამანათს იღებთ ავტობუსის გაჩერებაზე. მოგვწერეთ WhatsApp-ში."],
      ["როგორ დავჯავშნო?", "აირჩიეთ თარიღი და გაჩერება საიტზე და გაგზავნეთ ჯავშანი WhatsApp-ში, ან დაგვირეკეთ: +995 598 80 80 22."]],
    msg: `გამარჯობა! მინდა ადგილის დაჯავშნა: მოსკოვი → ${c.n.ka}.`, other: o => `მოსკოვი — ${o.n.ka}`, back: `უკან: ${c.n.ka} — მოსკოვი`
  }),
  ru: c => ({
    title: `Автобус Москва — ${c.n.ru}: расписание, цена, билеты | Имерети Тур`,
    desc: `Автобус из Москвы в ${c.n.ru}: отправление ${days("ru", "ru")} от м. Аннино.${priceR ? " Билет " + priceR + "." : ""} 30 кг багажа бесплатно. Бронирование онлайн за 1 минуту.`,
    kick: "Автобус", h1: `Москва — ${c.n.ru}`, sub: `Регулярный рейс из Москвы в ${c.n.ru} через Верхний Ларс. Бронирование за 1 минуту.`,
    fS: "Отправление", start: "Москва, метро «Аннино»", fD: "Дни", fP: "Цена", fE: "Прибытие", end: c.n.ru,
    rH: "Маршрут", wH: "Почему мы",
    li: ["Комфортные автобусы: кондиционер, Wi-Fi, USB-зарядка", "30 кг багажа бесплатно", "Бронирование за 1 минуту, без регистрации", "Посылки из Москвы в Грузию — 10 ₾/кг"],
    cta: "Забронировать", sch: "Всё расписание", qH: "Частые вопросы", oH: "Другие направления",
    faq: [[`Когда отправляется автобус из Москвы в ${c.n.ru}?`, `${days("ru", "ru")}. Посадка у метро «Аннино» (МКАД 33 км). Точные даты смотрите в расписании.`],
      priceR && [`Сколько стоит билет из Москвы в ${c.n.ru}?`, `${priceR} за место. Для бронирования достаточно 25% предоплаты.`],
      ["Сколько ехать?", "Около полутора суток — зависит от очереди на Верхнем Ларсе и погоды. 30 кг багажа — бесплатно, сверх нормы — 10 лари/кг."],
      [`Можно отправить посылку из Москвы в ${c.n.ru}?`, "Да, 10 лари за 1 кг. Получатель забирает посылку на остановке автобуса. Напишите нам в WhatsApp."],
      ["Как забронировать?", "Выберите дату и остановку на сайте и отправьте заявку в WhatsApp или позвоните: +995 598 80 80 22."]],
    msg: `Здравствуйте! Хочу забронировать место: Москва → ${c.n.ru}.`, other: o => `Москва — ${o.n.ru}`, back: `Обратно: ${c.n.ru} — Москва`
  }),
  en: c => ({
    title: `Moscow — ${c.n.en} bus: schedule, price, tickets | Imereti Tour`,
    desc: `Bus from Moscow to ${c.n.en}: departures ${days("ru", "en")} from Annino metro.${priceR ? " Ticket " + priceR + "." : ""} 30 kg of luggage free. Book online in 1 minute.`,
    kick: "Bus", h1: `Moscow — ${c.n.en}`, sub: `Regular bus from Moscow to ${c.n.en} via Upper Lars. Book a seat in 1 minute.`,
    fS: "Departure", start: "Moscow, Annino metro", fD: "Days", fP: "Price", fE: "Arrival", end: c.n.en,
    rH: "Route", wH: "Why us",
    li: ["Comfortable coaches: air conditioning, Wi-Fi, USB charging", "30 kg of luggage free", "Book in 1 minute, no sign-up", "Parcels from Moscow to Georgia — 10 ₾/kg"],
    cta: "Book a seat", sch: "Full schedule", qH: "FAQ", oH: "Other routes",
    faq: [[`When does the bus from Moscow to ${c.n.en} leave?`, `${days("ru", "en")}, from Annino metro (MKAD 33 km). See the schedule for exact dates.`],
      priceR && [`How much is a ticket from Moscow to ${c.n.en}?`, `${priceR} per seat. Only 25% prepayment to book.`],
      ["How long is the trip?", "About a day and a half — depends on the queue at Upper Lars and the weather. 30 kg of luggage free, extra — 10 GEL/kg."],
      [`Can I send a parcel from Moscow to ${c.n.en}?`, "Yes, 10 GEL per 1 kg. The recipient collects it at the bus stop. Message us on WhatsApp."],
      ["How do I book?", "Pick a date and stop on the website and send the request on WhatsApp, or call +995 598 80 80 22."]],
    msg: `Hello! I would like to book a seat: Moscow → ${c.n.en}.`, other: o => `Moscow — ${o.n.en}`, back: `Back: ${c.n.en} — Moscow`
  })
};
export const RTX = (c: City) => (c.rev ? RTR : RT);
// მარშრუტის გვერდის აღწერა („როგორ ჩავიდეთ …“) + ამანათები ამ მიმართულებით
function routeIntro(c: City, l: Lang): string[] {
  const n = c.n[l], rev = !!c.rev, t = (rev ? CFG.stops : CFG.stops)[c.i] || "";
  if (l === "ka") return rev
    ? [`როგორ ჩავიდეთ მოსკოვიდან ${kaLoc(n)} ავტობუსით`, `„იმერეთი ტურის“ ავტობუსი მოსკოვი — ${n} გადის მოსკოვიდან, მეტრო „ანინოსთან“ (МКАД 33 კმ): ${days("ru", "ka")}. მარშრუტი ზემო ლარსის გავლით მიდის, გზაში დაახლოებით დღე-ნახევარია. ბილეთი — ${CFG.price.ru || PR} ლარი (${RUB} ₽), 30 კგ ბარგი უფასოა, დამატებით — ${KG} ლარი/კგ. დაჯავშნა ონლაინ 1 წუთში, რეგისტრაციის გარეშე: საკმარისია 25% წინასწარ.`,
      `ამანათი მოსკოვიდან ${kaLoc(n)}`, `ამანათი იმავე ავტობუსით მიდის — ${KG} ლარი 1 კგ. გადმოგვეცით მოსკოვში, მეტრო „ანინოსთან“, ადრესატი კი ${kaLoc(n)} იღებს.`]
    : [`როგორ ჩავიდეთ ${kaAbl(n)} მოსკოვში ავტობუსით`, `„იმერეთი ტურის“ ავტობუსი ${n} — მოსკოვი გადის ${kaAbl(n)}: ${days("ge", "ka", t)}, ${t}-ზე. მარშრუტი ზემო ლარსის გავლით მიდის და ჩადის მოსკოვში, მეტრო „ანინოსთან“ (МКАД 33 კმ). გზაში დაახლოებით დღე-ნახევარია. ბილეთი — ${PR} ლარი (${RUB} ₽), 30 კგ ბარგი უფასოა, დამატებით — ${KG} ლარი/კგ. დაჯავშნა ონლაინ 1 წუთში, რეგისტრაციის გარეშე: საკმარისია 25% წინასწარ.`,
      `ამანათი ${kaAbl(n)} მოსკოვში`, `ამანათი იმავე ავტობუსით მიდის — ${KG} ლარი 1 კგ. გადმოგვეცით გაჩერებაზე, ადრესატი კი მოსკოვში, მეტრო „ანინოსთან“ იღებს.`];
  if (l === "ru") return rev
    ? [`Как доехать из Москвы в ${n} на автобусе`, `Автобус Москва — ${n} компании «Имерети Тур» отправляется от метро «Аннино» (МКАД 33 км): ${days("ru", "ru")}. Маршрут идёт через КПП Верхний Ларс, в пути около полутора суток. Билет — ${CFG.price.ru || PR} лари (${RUB} ₽), 30 кг багажа бесплатно, сверх нормы — ${KG} лари за кг. Бронирование онлайн за 1 минуту, без регистрации: достаточно предоплаты 25%.`,
      `Посылки из Москвы в ${n}`, `Посылка едет этим же автобусом — ${KG} лари за кг. Передайте её на остановке у метро «Аннино» в Москве, получатель забирает её в ${n}.`]
    : [`Как доехать из ${n} в Москву на автобусе`, `Автобус ${n} — Москва компании «Имерети Тур» отправляется из ${n}: ${days("ge", "ru", t)}, в ${t}. Маршрут идёт через КПП Верхний Ларс до метро «Аннино» в Москве (МКАД 33 км), в пути около полутора суток. Билет — ${PR} лари (${RUB} ₽), 30 кг багажа бесплатно, сверх нормы — ${KG} лари за кг. Бронирование онлайн за 1 минуту, без регистрации: достаточно предоплаты 25%.`,
      `Посылки из ${n} в Москву`, `Посылка едет этим же автобусом — ${KG} лари за кг. Передайте её на остановке в ${n}, получатель забирает её в Москве у метро «Аннино».`];
  return rev
    ? [`How to get from Moscow to ${n} by bus`, `The Imereti Tour bus from Moscow to ${n} leaves from Annino metro (MKAD 33 km): ${days("ru", "en")}. It crosses the border at Upper Lars and takes about a day and a half. A ticket is ${CFG.price.ru || PR} GEL (${RUB} RUB), 30 kg of luggage free, extra ${KG} GEL per kg. Book online in 1 minute, no sign-up, only 25% prepayment.`,
      `Parcels from Moscow to ${n}`, `Parcels travel on the same bus — ${KG} GEL per kg. Hand it over at Annino metro in Moscow; the recipient collects it in ${n}.`]
    : [`How to get from ${n} to Moscow by bus`, `The Imereti Tour bus from ${n} to Moscow leaves ${days("ge", "en", t)} at ${t}. It crosses the border at Upper Lars and arrives at Annino metro in Moscow (MKAD 33 km) in about a day and a half. A ticket is ${PR} GEL (${RUB} RUB), 30 kg of luggage free, extra ${KG} GEL per kg. Book online in 1 minute, no sign-up, only 25% prepayment.`,
      `Parcels from ${n} to Moscow`, `Parcels travel on the same bus — ${KG} GEL per kg. Hand it over at the stop in ${n}; the recipient collects it in Moscow at Annino metro.`];
}
// წინადადება: რომელ დღეებში, რომელ საათზე და საიდან გადის
function nextHead(c: City, l: Lang): string {
  const n = c.n[l], t = CFG.stops[c.i], night = !c.rev && t === "00:00", tb = c.i === 4;
  const w = wdays(c.rev ? CFG.days.ru : night ? CFG.days.ge.map(d => (d + 6) % 7) : CFG.days.ge, l);
  if (c.rev) return ({
    ka: (tb ? "მოსკოვი თბილისი ავტობუსი" : "ავტობუსი მოსკოვიდან " + kaLoc(n)) + " გადის " + w + ", მეტრო „ანინოდან“.",
    ru: "Автобус Москва — " + n + ": отправление " + w + " от метро «Аннино».",
    en: "Moscow to " + n + " bus: departures " + w + " from Annino metro."
  })[l];
  return ({
    ka: (tb ? "თბილისი მოსკოვი ავტობუსი" : "ავტობუსი " + kaAbl(n) + " მოსკოვამდე") + " გადის " + w + ", " + (night ? "ღამის " : "") + t + "-ზე" + (tb ? ", დავით აღმაშენებლის ხეივანი 29-დან (მარი მარკეტთან)" : "") + ".",
    ru: "Автобус " + n + " — Москва: отправление " + w + (night ? " ночью в " : " в ") + t + (tb ? ", аллея Давида Агмашенебели 29 (у «Мари маркет»)" : "") + ".",
    en: n + " to Moscow bus: departures " + w + (night ? " at night, " : " at ") + t + "."
  })[l];
}
const NEXT_T: Record<Lang, string> = { ka: "უახლოესი გასვლები:", ru: "Ближайшие рейсы:", en: "Next departures:" };
const SHARE_T: Record<Lang, string> = { ka: "📤 გაუზიარე ახლობელს", ru: "📤 Поделиться с близкими", en: "📤 Share with family" };
const nextBlock = (c: City, l: Lang) => {
  const list = nextDates(c.rev, c.i);
  if (!list.length) return "";
  return '<div class="rt-next"><p><b>' + esc(nextHead(c, l)) + "</b></p><p>" + NEXT_T[l] + '</p><ul class="rt-dates" data-off="' + (c.rev ? 3 : 4) + '">' + list.map(x => '<li data-until="' + x.until + '" data-day="' + x.d.toISOString().slice(0, 10) + '">' + esc(dayLabel(x.d, l)) + "</li>").join("") + '</ul><button type="button" class="rt-share">' + SHARE_T[l] + "</button></div>";
};
// თბილისის გვერდების აღწერა Google-ისთვის (ყველაზე ხშირად ეძებენ): მოკლე, 4 უახლოესი თარიღით
export const tbDesc = (c: City, l: Lang) => {
  if (c.i !== 4 || l === "en") return "";
  const list = nextDates(c.rev, c.i).slice(0, 4);
  if (!list.length) return "";
  const price = (c.rev ? CFG.price.ru : CFG.price.ge) + " " + CFG.cur + " (" + RUB + " ₽)";
  const w = wdays(c.rev ? CFG.days.ru : CFG.days.ge, l);
  if (l === "ka") return (c.rev ? "მოსკოვი თბილისი" : "თბილისი მოსკოვი") + " ავტობუსი გადის " + w + (c.rev ? "" : ", " + CFG.stops[4] + "-ზე") + ". უახლოესი: " + dateList(list, l) + ". ბილეთი " + price + ", 30 კგ ბარგი უფასოა.";
  return "Автобус " + (c.rev ? "Москва — Тбилиси" : "Тбилиси — Москва") + ": отправление " + w + (c.rev ? "" : " в " + CFG.stops[4]) + ". Ближайшие рейсы: " + dateList(list, l) + ". Билет " + price + ", 30 кг багажа бесплатно.";
};
const introHtml = (c: City, l: Lang) => { const x = routeIntro(c, l); return `<article class="prose art rt-intro">${nextBlock(c, l)}<h2>${esc(x[0])}</h2><p>${esc(x[1])}</p><h2>${esc(x[2])}</h2><p>${esc(x[3])}</p></article>`; };
const IMQ: Record<Lang, Faq> = {"ka":["ზესტაფონიდან, სამტრედიიდან, წყალტუბოდან ან იმერეთის სხვა ქალაქიდან როგორ ვიმგზავრო?","იმერეთიდან ყველაზე ახლოს ქუთაისის გაჩერებაა: Lukoil, ლადო ასათიანის 98. ზესტაფონიდან, სამტრედიიდან, წყალტუბოდან, ტყიბულიდან, ჭიათურიდან, თერჯოლიდან, ვანიდან, ბაღდათიდან და ხონიდან მგზავრები აქ სხდებიან და აქვე ჩამოდიან."],"ru":["Я из Зестафони, Самтредиа, Цхалтубо или другого города Имерети — где сесть?","Ближайшая остановка для всей Имерети — Кутаиси: Lukoil, ул. Ладо Асатиани, 98. Пассажиры из Зестафони, Самтредиа, Цхалтубо, Ткибули, Чиатуры, Терджолы, Вани, Багдати и Хони садятся и выходят здесь."],"en":["I live in Zestaponi, Samtredia, Tskaltubo or elsewhere in Imereti — where do I board?","The nearest stop for all of Imereti is Kutaisi: Lukoil, 98 Lado Asatiani St. Passengers from Zestaponi, Samtredia, Tskaltubo, Tkibuli, Chiatura, Terjola, Vani, Baghdati and Khoni board and get off here."]};
// თბილისის გვერდი (ყველაზე ხშირად ეძებენ): საიდან გადის და სად ვიყიდო ბილეთი
const TBQ = (lg: Lang): Faq[] => { const d = (l: Lang) => days("ge", l, CFG.stops[4]), t = CFG.stops[4]; return {
  ka: [["საიდან გადის ავტობუსი თბილისიდან მოსკოვში?", `დავით აღმაშენებლის ხეივანი 29, მარი მარკეტთან. გასვლა: ${d("ka")}, ${t}-ზე.`], ["სად ვიყიდო ავტობუსის ბილეთები თბილისი — მოსკოვი?", "ონლაინ, ამ საიტზე: აირჩიეთ თარიღი და გამოგვიგზავნეთ ჯავშანი WhatsApp-ში (+995 598 80 80 22). რეგისტრაცია არ სჭირდება, საკმარისია 25% წინასწარ."],
    // Google-ში ხშირად ეძებენ „თბილისი მოსკოვი მინივენი / მარშუტკა“ და „თბილისი მოსკოვი ამანათი“
    ["მინივენით (მარშუტკით) მიდიხართ თბილისიდან მოსკოვში?", "არა, დიდი ტურისტული ავტობუსით: კონდიციონერი, Wi-Fi, USB დამტენი, 30 კგ ბარგი ერთ მგზავრზე უფასოა. ავტობუსების ნამდვილი ფოტოები „ავტობუსების“ გვერდზეა."],
    ["შეიძლება ამანათის გაგზავნა თბილისიდან მოსკოვში?", "დიახ, იმავე ავტობუსით: 10 ლარი 1 კგ. ამანათს ჩაიბარებთ დავით აღმაშენებლის ხეივანი 29-ში, ავტობუსის გასვლისას, ადრესატი კი მიიღებს მეტრო „ანინოსთან“. წინასწარ მოგვწერეთ WhatsApp-ში."]],
  ru: [["Откуда отправляется автобус из Тбилиси в Москву?", `Аллея Давида Агмашенебели 29, у «Мари маркет». Отправление: ${d("ru")}, в ${t}.`], ["Где купить билет на автобус Тбилиси — Москва?", "Онлайн на этом сайте: выберите дату и отправьте заявку в WhatsApp (+995 598 80 80 22). Регистрация не нужна, достаточно предоплаты 25%."],
    ["Это маршрутка (микроавтобус) или большой автобус?", "Большой туристический автобус: кондиционер, Wi-Fi, USB-зарядка, 30 кг багажа на человека бесплатно. Настоящие фото — на странице «Автобусы»."],
    ["Можно отправить посылку из Тбилиси в Москву?", "Да, этим же автобусом: 10 лари за кг. Посылку сдают на Аллее Агмашенебели 29 при отправлении автобуса, получатель забирает её у метро «Аннино». Напишите заранее в WhatsApp."]],
  en: [["Where does the Tbilisi — Moscow bus leave from?", `29 Davit Aghmashenebeli Alley, by Mari Market. Departures: ${d("en")}, ${t}.`], ["Where can I buy a Tbilisi — Moscow bus ticket?", "Online on this website: pick a date and send the request on WhatsApp (+995 598 80 80 22). No sign-up, only 25% prepayment."],
    ["Is it a minivan or a full-size bus?", "A full-size coach: air conditioning, Wi-Fi, USB charging, 30 kg of luggage per passenger free. Real photos are on the Buses page."],
    ["Can I send a parcel from Tbilisi to Moscow?", "Yes, on the same bus: 10 GEL per kg. Hand it over at 29 Aghmashenebeli Alley when the bus leaves; the recipient collects it at Annino metro in Moscow. Message us on WhatsApp first."]]
}[lg]; };
export const faqOf = (c: City, l: Lang, t: RouteText): Faq[] => (t.faq.filter(Boolean) as Faq[]).concat(c.i === 3 ? [IMQ[l]] : [], c.i === 4 && !c.rev ? TBQ(l) : []);
export function routeHtmlR(c: City, l: Lang, LB: string): string {
  const t = RTR[l](c), K = TX[l];
  const stops = `<li class="me"><b>${esc(t.start)}</b></li>` + STOPS.slice().reverse().map(s => `<li${STOPS.indexOf(s) === c.i ? ' class="me"' : ""}>${esc(s[1][l])}</li>`).join("");
  const fwd = CITY.find(o => o.i === c.i)!;
  return `
      <div class="phd phd3" data-scene="bus"><canvas class="phgl" aria-hidden="true"></canvas><div class="w"><h1>${esc(t.kick + " " + t.h1)}</h1><p class="sub">${esc(t.sub)}</p></div></div>
      <div class="w">
        <div class="rt-facts"><div><small>${t.fS}</small><b>${esc(t.start)}</b></div><div><small>${t.fD}</small><b>${esc(days("ru", l))}</b></div>${priceR ? `<div><small>${t.fP}</small><b>${esc(priceR)}</b></div>` : ""}<div><small>${t.fE}</small><b>${esc(t.end)}</b></div></div>
        <div class="two">
          <div class="box rbox"><h2>${t.rH}</h2><ol class="route rt-route">${stops}</ol></div>
          <div class="box"><h2>${t.wH}</h2><ul class="rt-list">${t.li.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
            <p class="ctas"><a class="btn coral mag" href="${LB || "./"}?st=${c.i}&dir=ru#book">${esc(t.cta)}</a><a class="btn wa" href="https://wa.me/995598808022?text=${encodeURIComponent(t.msg)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="${LB}schedule/">${esc(t.sch)}</a></p></div>
        </div>
        ${introHtml(c, l)}
        ${cityMaps(fwd)}
        <h2 class="h2">${t.qH}</h2>
        <div class="faq f3d">${faqOf(c, l, t).map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}</div>
        <h2 class="h2">${t.oH}</h2>
        <div class="rt-other">${c.i === 3 ? `<a href="${LB}imereti/">${esc(TX[l].imN)}</a>` : ""}<a href="${LB}bus/${fwd.slug}/">${esc(t.back)}</a>${CITYR.filter(o => o !== c).map(o => `<a href="${LB}bus/${o.slug}/">${esc(t.other(o))}</a>`).join("")}</div>
      </div>`;
}
// ქალაქის გვერდზე: მხოლოდ ამ ქალაქის გაჩერება (თუ რუკა გვაქვს) + მოსკოვი — ყველა ქალაქის გვერდი უნიკალური რომ იყოს
function cityMaps(c: City): string {
  return MAPS.replace(/\n\s*<figure class="mapc">[\s\S]*?<\/figure>/g, f => {
    const t = (f.match(/title="([^"]+)"/) || [])[1];
    return t === "Moscow" || t === c.n.en ? f : "";
  });
}
export function routeHtml(c: City, l: Lang, LB: string): string {
  const t = RT[l](c), K = TX[l];
  const stops = STOPS.map((s, i) => `<li${i === c.i ? ' class="me"' : ""}><time>${CFG.stops[i] || s[0]}</time>${esc(s[1][l])}</li>`).join("") +
    `<li class="end"><b>${esc(t.end)}</b><small>${esc((K.rtl || "") + ": " + days("ru", l))}</small></li>`;
  return `
      <div class="phd phd3" data-scene="bus"><canvas class="phgl" aria-hidden="true"></canvas><div class="w"><h1>${esc(t.kick + " " + t.h1)}</h1><p class="sub">${esc(t.sub)}</p></div></div>
      <div class="w">
        <div class="rt-facts"><div><small>${t.fT}</small><b>${c.time}</b></div><div><small>${t.fD}</small><b>${esc(days("ge", l, c.time))}</b></div>${price ? `<div><small>${t.fP}</small><b>${esc(price)}</b></div>` : ""}<div><small>${t.fE}</small><b>${esc(t.end)}</b></div></div>
        <div class="two">
          <div class="box rbox"><h2>${t.rH}</h2><ol class="route rt-route">${stops}</ol></div>
          <div class="box"><h2>${t.wH}</h2><ul class="rt-list">${t.li.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
            <p class="ctas"><a class="btn coral mag" href="${LB || "./"}?st=${c.i}#book">${esc(t.cta)}</a><a class="btn wa" href="https://wa.me/995598808022?text=${encodeURIComponent(t.msg)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="${LB}schedule/">${esc(t.sch)}</a></p></div>
        </div>
        ${introHtml(c, l)}
        ${cityMaps(c)}
        <h2 class="h2">${t.qH}</h2>
        <div class="faq f3d">${faqOf(c, l, t).map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}</div>
        <h2 class="h2">${t.oH}</h2>
        <div class="rt-other">${c.i === 3 ? `<a href="${LB}imereti/">${esc(TX[l].imN)}</a>` : ""}<a href="${LB}bus/moscow-${c.n.en.toLowerCase()}/">${esc(RTR[l](c).h1)}</a>${CITY.filter(o => o !== c).map(o => `<a href="${LB}bus/${o.slug}/">${esc(t.other(o))}</a>`).join("")}</div>
      </div>`;
}
