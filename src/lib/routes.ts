// ქალაქების გვერდები: bus/batumi-moscow/ … და საპირისპირო bus/moscow-batumi/ … (თითო გაჩერებაზე, სამ ენაზე).
// გაჩერებები public/js/script.js-დან (S), დრო/დღეები/ფასი public/js/schedule-config.js-დან.
import { STOPS } from "./i18n";
import type { Lang } from "./site";
import { CFG, RUB, price, priceR, PR, days, nextDates, dateList, wdays, atRu } from "./schedule";

export interface City { i: number; slug: string; n: Record<Lang, string>; time?: string; rev?: boolean; pc?: boolean } // pc: ამანათების გვერდი (parcels/…)
export type Faq = [string, string];
export interface RouteText {
  title: string; desc: string; kick: string; h1: string; sub: string;
  fT?: string; fS?: string; start?: string; fD: string; fP: string; fE: string; end: string;
  rH: string; wH: string; li: string[]; cta: string; sch: string; qH: string; oH: string;
  faq: (Faq | "")[]; msg: string; other: (o: City) => string; back?: string;
}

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
      [`რამდენ ხანს გრძელდება მგზავრობა ავტობუსით ${kaAbl(c.n.ka)} მოსკოვამდე?`, "დაახლოებით დღე-ნახევარი — დამოკიდებულია ზემო ლარსზე რიგსა და ამინდზე. 30 კგ ბარგი უფასოა, დამატებით — 10 ლარი/კგ."],
      c.i === 4 ? "" : [`შეიძლება ამანათის ან ნივთების გაგზავნა ${kaAbl(c.n.ka)} მოსკოვში?`, "დიახ, იმავე ავტობუსით; ფასი ამანათზეა დამოკიდებული. ამანათს გადმოგვცემთ გაჩერებაზე, ავტობუსის გასვლისას, ადრესატი კი მოსკოვში, მეტრო „ანინოსთან“ იღებს. წინასწარ მოგვწერეთ WhatsApp-ში ან Telegram-ში."],
      ["რა საბუთები მჭირდება რუსეთში შესასვლელად?", "საქართველოს მოქალაქეს ვიზა არ სჭირდება: საჭიროა მოქმედი პასპორტი და «Госуслуги RuID» აპლიკაციაში შესვლამდე მინიმუმ 72 საათით ადრე შევსებული განაცხადი (6 წლიდან)."],
      ["როგორ დავჯავშნო?", "აირჩიეთ თარიღი და გაჩერება საიტზე და გაგზავნეთ ჯავშანი WhatsApp-ში ან Telegram-ში, ან დაგვირეკეთ: +995 598 80 80 22."]],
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
      [`Сколько ехать на автобусе из ${c.n.ru} в Москву?`, "Около полутора суток — зависит от очереди на Верхнем Ларсе и погоды. 30 кг багажа — бесплатно, сверх нормы — 10 лари/кг."],
      c.i === 4 ? "" : [`Можно ли отправить посылку или вещи из ${c.n.ru} в Москву?`, "Да, этим же автобусом; цена зависит от посылки. Посылку сдают на остановке к отправлению автобуса, получатель забирает её в Москве у метро «Аннино». Напишите заранее в WhatsApp или Telegram."],
      ["Какие документы нужны для въезда в Россию?", "Гражданам Грузии виза не нужна: нужны действующий паспорт и заявление в приложении «Госуслуги RuID», поданное не позднее чем за 72 часа до въезда (с 6 лет)."],
      ["Как забронировать?", "Выберите дату и остановку на сайте и отправьте заявку в WhatsApp или Telegram, или позвоните: +995 598 80 80 22."]],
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
      [`How long is the bus trip from ${c.n.en} to Moscow?`, "About a day and a half — depends on the queue at Upper Lars and the weather. 30 kg of luggage free, extra — 10 GEL/kg."],
      c.i === 4 ? "" : [`Can I send a parcel or belongings from ${c.n.en} to Moscow?`, "Yes, on the same bus; the price depends on the parcel. Hand it over at the stop when the bus leaves; the recipient collects it at Annino metro in Moscow. Message us on WhatsApp or Telegram first."],
      ["What documents do I need to enter Russia?", "Georgian citizens need no visa: a valid passport and a “Gosuslugi RuID” application filed at least 72 hours before entry (age 6 and over)."],
      ["How do I book?", "Pick a date and stop on the website and send the request on WhatsApp or Telegram, or call +995 598 80 80 22."]],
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
    li: ["კომფორტული ავტობუსები: კონდიციონერი, Wi-Fi, USB დამტენი", "30 კგ ბარგი უფასოა", "დაჯავშნა 1 წუთში, რეგისტრაციის გარეშე", "ამანათები მოსკოვიდან საქართველოში — ფასი შეთანხმებით"],
    cta: "დაჯავშნა", sch: "სრული განრიგი", qH: "ხშირი კითხვები", oH: "სხვა მიმართულებები",
    faq: [[`როდის გადის ავტობუსი მოსკოვიდან ${kaLoc(c.n.ka)}?`, `${days("ru", "ka")}. გასვლა მეტრო „ანინოსთან“ (МКАД 33 км). ზუსტი თარიღები იხილეთ განრიგში.`],
      priceR && [`რა ღირს ბილეთი მოსკოვიდან ${kaLoc(c.n.ka)}?`, `${priceR} ერთ ადგილზე. დაჯავშნისას საკმარისია 25% წინასწარ.`],
      [`რამდენ ხანს გრძელდება მგზავრობა ავტობუსით მოსკოვიდან ${kaLoc(c.n.ka)}?`, "დაახლოებით დღე-ნახევარი — დამოკიდებულია ზემო ლარსზე რიგსა და ამინდზე. 30 კგ ბარგი უფასოა, დამატებით — 10 ლარი/კგ."],
      [`შემიძლია ამანათის ან ნივთების გაგზავნა მოსკოვიდან ${kaLoc(c.n.ka)}?`, "დიახ. ფასი ამანათზეა დამოკიდებული — მოგვწერეთ WhatsApp-ში ან Telegram-ში, რას აგზავნით. ამანათს იღებთ ავტობუსის გაჩერებაზე."],
      ["სჭირდება თუ არა დაზღვევა საქართველოში შესასვლელად?", "უცხო ქვეყნის მოქალაქეებს, მათ შორის რუსეთის მოქალაქეებს, 2026 წლის 1 იანვრიდან სამედიცინო დაზღვევა სჭირდებათ მთელი ვიზიტის ვადით (დაფარვა მინიმუმ 30 000 ლარი). საქართველოს მოქალაქეებს — არა."],
      ["როგორ დავჯავშნო?", "აირჩიეთ თარიღი და გაჩერება საიტზე და გაგზავნეთ ჯავშანი WhatsApp-ში ან Telegram-ში, ან დაგვირეკეთ: +995 598 80 80 22."]],
    msg: `გამარჯობა! მინდა ადგილის დაჯავშნა: მოსკოვი → ${c.n.ka}.`, other: o => `მოსკოვი — ${o.n.ka}`, back: `უკან: ${c.n.ka} — მოსკოვი`
  }),
  ru: c => ({
    title: `Автобус Москва — ${c.n.ru}: расписание, цена, билеты | Имерети Тур`,
    desc: `Автобус из Москвы в ${c.n.ru}: отправление ${days("ru", "ru")} от м. Аннино.${priceR ? " Билет " + priceR + "." : ""} 30 кг багажа бесплатно. Бронирование онлайн за 1 минуту.`,
    kick: "Автобус", h1: `Москва — ${c.n.ru}`, sub: `Регулярный рейс из Москвы в ${c.n.ru} через Верхний Ларс. Бронирование за 1 минуту.`,
    fS: "Отправление", start: "Москва, метро «Аннино»", fD: "Дни", fP: "Цена", fE: "Прибытие", end: c.n.ru,
    rH: "Маршрут", wH: "Почему мы",
    li: ["Комфортные автобусы: кондиционер, Wi-Fi, USB-зарядка", "30 кг багажа бесплатно", "Бронирование за 1 минуту, без регистрации", "Посылки из Москвы в Грузию — цена по договорённости"],
    cta: "Забронировать", sch: "Всё расписание", qH: "Частые вопросы", oH: "Другие направления",
    faq: [[`Когда отправляется автобус из Москвы в ${c.n.ru}?`, `${days("ru", "ru")}. Посадка у метро «Аннино» (МКАД 33 км). Точные даты смотрите в расписании.`],
      priceR && [`Сколько стоит билет из Москвы в ${c.n.ru}?`, `${priceR} за место. Для бронирования достаточно 25% предоплаты.`],
      [`Сколько ехать на автобусе из Москвы в ${c.n.ru}?`, "Около полутора суток — зависит от очереди на Верхнем Ларсе и погоды. 30 кг багажа — бесплатно, сверх нормы — 10 лари/кг."],
      [`Можно ли отправить посылку или вещи из Москвы в ${c.n.ru}?`, "Да. Цена зависит от посылки — напишите нам в WhatsApp или Telegram, что отправляете. Получатель забирает посылку на остановке автобуса."],
      ["Нужна ли страховка для въезда в Грузию?", "Иностранным гражданам, в том числе гражданам России, с 1 января 2026 года нужна медицинская страховка на весь срок поездки (покрытие не менее 30 000 лари). Гражданам Грузии она не нужна."],
      ["Как забронировать?", "Выберите дату и остановку на сайте и отправьте заявку в WhatsApp или Telegram, или позвоните: +995 598 80 80 22."]],
    msg: `Здравствуйте! Хочу забронировать место: Москва → ${c.n.ru}.`, other: o => `Москва — ${o.n.ru}`, back: `Обратно: ${c.n.ru} — Москва`
  }),
  en: c => ({
    title: `Moscow — ${c.n.en} bus: schedule, price, tickets | Imereti Tour`,
    desc: `Bus from Moscow to ${c.n.en}: departures ${days("ru", "en")} from Annino metro.${priceR ? " Ticket " + priceR + "." : ""} 30 kg of luggage free. Book online in 1 minute.`,
    kick: "Bus", h1: `Moscow — ${c.n.en}`, sub: `Regular bus from Moscow to ${c.n.en} via Upper Lars. Book a seat in 1 minute.`,
    fS: "Departure", start: "Moscow, Annino metro", fD: "Days", fP: "Price", fE: "Arrival", end: c.n.en,
    rH: "Route", wH: "Why us",
    li: ["Comfortable coaches: air conditioning, Wi-Fi, USB charging", "30 kg of luggage free", "Book in 1 minute, no sign-up", "Parcels from Moscow to Georgia — price on request"],
    cta: "Book a seat", sch: "Full schedule", qH: "FAQ", oH: "Other routes",
    faq: [[`When does the bus from Moscow to ${c.n.en} leave?`, `${days("ru", "en")}, from Annino metro (MKAD 33 km). See the schedule for exact dates.`],
      priceR && [`How much is a ticket from Moscow to ${c.n.en}?`, `${priceR} per seat. Only 25% prepayment to book.`],
      [`How long is the bus trip from Moscow to ${c.n.en}?`, "About a day and a half — depends on the queue at Upper Lars and the weather. 30 kg of luggage free, extra — 10 GEL/kg."],
      [`Can I send a parcel or belongings from Moscow to ${c.n.en}?`, "Yes. The price depends on the parcel — tell us on WhatsApp or Telegram what you are sending. The recipient collects it at the bus stop."],
      ["Do I need insurance to enter Georgia?", "Since 1 January 2026, foreign citizens, including Russian citizens, need health insurance covering their whole stay (minimum cover 30,000 GEL). Georgian citizens don’t."],
      ["How do I book?", "Pick a date and stop on the website and send the request on WhatsApp or Telegram, or call +995 598 80 80 22."]],
    msg: `Hello! I would like to book a seat: Moscow → ${c.n.en}.`, other: o => `Moscow — ${o.n.en}`, back: `Back: ${c.n.en} — Moscow`
  })
};
export const RTX = (c: City) => (c.rev ? RTR : RT);
// მარშრუტის გვერდის აღწერა („როგორ ჩავიდეთ …“) + ამანათები ამ მიმართულებით
export function routeIntro(c: City, l: Lang): string[] {
  const n = c.n[l], rev = !!c.rev, t = (rev ? CFG.stops : CFG.stops)[c.i] || "";
  if (l === "ka") return rev
    ? [`როგორ ჩავიდეთ მოსკოვიდან ${kaLoc(n)} ავტობუსით`, `„იმერეთი ტურის“ ავტობუსი მოსკოვი — ${n} გადის მოსკოვიდან, მეტრო „ანინოსთან“ (МКАД 33 კმ): ${days("ru", "ka")}. მარშრუტი ზემო ლარსის გავლით მიდის, გზაში დაახლოებით დღე-ნახევარია. ბილეთი — ${CFG.price.ru || PR} ლარი (${RUB} ₽), 30 კგ ბარგი უფასოა, დამატებით — 10 ლარი/კგ. დაჯავშნა ონლაინ 1 წუთში, რეგისტრაციის გარეშე: საკმარისია 25% წინასწარ.`,
      `ამანათი მოსკოვიდან ${kaLoc(n)}`, `ამანათი იმავე ავტობუსით მიდის; ფასს WhatsApp-ში ან Telegram-ში შეგითანხმებთ. გადმოგვეცით მოსკოვში, მეტრო „ანინოსთან“, ადრესატი კი ${kaLoc(n)} იღებს.`]
    : [`როგორ ჩავიდეთ ${kaAbl(n)} მოსკოვში ავტობუსით`, `„იმერეთი ტურის“ ავტობუსი ${n} — მოსკოვი გადის ${kaAbl(n)}: ${days("ge", "ka", t)}, ${t}-ზე. მარშრუტი ზემო ლარსის გავლით მიდის და ჩადის მოსკოვში, მეტრო „ანინოსთან“ (МКАД 33 კმ). გზაში დაახლოებით დღე-ნახევარია. ბილეთი — ${PR} ლარი (${RUB} ₽), 30 კგ ბარგი უფასოა, დამატებით — 10 ლარი/კგ. დაჯავშნა ონლაინ 1 წუთში, რეგისტრაციის გარეშე: საკმარისია 25% წინასწარ.`,
      `ამანათი ${kaAbl(n)} მოსკოვში`, `ამანათი იმავე ავტობუსით მიდის; ფასს WhatsApp-ში ან Telegram-ში შეგითანხმებთ. გადმოგვეცით გაჩერებაზე, ადრესატი კი მოსკოვში, მეტრო „ანინოსთან“ იღებს.`];
  if (l === "ru") return rev
    ? [`Как доехать из Москвы в ${n} на автобусе`, `Добраться из Москвы в ${n} без пересадок можно прямым автобусом «Имерети Тур». Автобус Москва — ${n} отправляется от метро «Аннино» (МКАД 33 км): ${days("ru", "ru")}. Маршрут идёт через КПП Верхний Ларс, в пути около полутора суток. Билет — ${CFG.price.ru || PR} лари (${RUB} ₽), 30 кг багажа бесплатно, сверх нормы — 10 лари за кг. Бронирование онлайн за 1 минуту, без регистрации: достаточно предоплаты 25%.`,
      `Посылки из Москвы в ${n}`, `Посылка едет этим же автобусом; цену согласуем в WhatsApp или Telegram. Передайте её на остановке у метро «Аннино» в Москве, получатель забирает её в ${n}.`]
    : [`Как доехать из ${n} в Москву на автобусе`, `Автобус ${n} — Москва компании «Имерети Тур» отправляется из ${n}: ${days("ge", "ru", t)}, в ${t}. Маршрут идёт через КПП Верхний Ларс до метро «Аннино» в Москве (МКАД 33 км), в пути около полутора суток. Билет — ${PR} лари (${RUB} ₽), 30 кг багажа бесплатно, сверх нормы — 10 лари за кг. Бронирование онлайн за 1 минуту, без регистрации: достаточно предоплаты 25%.`,
      `Посылки из ${n} в Москву`, `Посылка едет этим же автобусом; цену согласуем в WhatsApp или Telegram. Передайте её на остановке в ${n}, получатель забирает её в Москве у метро «Аннино».`];
  return rev
    ? [`How to get from Moscow to ${n} by bus`, `The Imereti Tour bus from Moscow to ${n} leaves from Annino metro (MKAD 33 km): ${days("ru", "en")}. It crosses the border at Upper Lars and takes about a day and a half. A ticket is ${CFG.price.ru || PR} GEL (${RUB} RUB), 30 kg of luggage free, extra 10 GEL per kg. Book online in 1 minute, no sign-up, only 25% prepayment.`,
      `Parcels from Moscow to ${n}`, `Parcels travel on the same bus; the price is agreed on WhatsApp or Telegram. Hand it over at Annino metro in Moscow; the recipient collects it in ${n}.`]
    : [`How to get from ${n} to Moscow by bus`, `The Imereti Tour bus from ${n} to Moscow leaves ${days("ge", "en", t)} at ${t}. It crosses the border at Upper Lars and arrives at Annino metro in Moscow (MKAD 33 km) in about a day and a half. A ticket is ${PR} GEL (${RUB} RUB), 30 kg of luggage free, extra 10 GEL per kg. Book online in 1 minute, no sign-up, only 25% prepayment.`,
      `Parcels from ${n} to Moscow`, `Parcels travel on the same bus; the price is agreed on WhatsApp or Telegram. Hand it over at the stop in ${n}; the recipient collects it in Moscow at Annino metro.`];
}
// წინადადება: რომელ დღეებში, რომელ საათზე და საიდან გადის
export function nextHead(c: City, l: Lang): string {
  const n = c.n[l], t = CFG.stops[c.i], night = !c.rev && t === "00:00", tb = c.i === 4;
  const w = wdays(c.rev ? CFG.days.ru : night ? CFG.days.ge.map(d => (d + 6) % 7) : CFG.days.ge, l);
  if (c.rev) return ({
    ka: (tb ? "მოსკოვი თბილისი ავტობუსი" : "ავტობუსი მოსკოვიდან " + kaLoc(n)) + " გადის " + w + atRu("ka") + ", მეტრო „ანინოდან“.",
    ru: "Автобус Москва — " + n + ": отправление " + w + atRu("ru") + " от метро «Аннино».",
    en: "Moscow to " + n + " bus: departures " + w + atRu("en") + " from Annino metro."
  })[l];
  return ({
    ka: (tb ? "თბილისი მოსკოვი ავტობუსი" : "ავტობუსი " + kaAbl(n) + " მოსკოვამდე") + " გადის " + w + ", " + (night ? "ღამის " : "") + t + "-ზე" + (tb ? ", დავით აღმაშენებლის ხეივანი 29-დან (მარი მარკეტთან)" : "") + ".",
    ru: "Автобус " + n + " — Москва: отправление " + w + (night ? " ночью в " : " в ") + t + (tb ? ", аллея Давида Агмашенебели 29 (у «Мари маркет»)" : "") + ".",
    en: n + " to Moscow bus: departures " + w + (night ? " at night, " : " at ") + t + "."
  })[l];
}
export const NEXT_T: Record<Lang, string> = { ka: "უახლოესი გასვლები:", ru: "Ближайшие рейсы:", en: "Next departures:" };
export const SHARE_T: Record<Lang, string> = { ka: "📤 გაუზიარე ახლობელს", ru: "📤 Поделиться с близкими", en: "📤 Share with family" };
// თბილისის გვერდების აღწერა Google-ისთვის (ყველაზე ხშირად ეძებენ): მოკლე, 4 უახლოესი თარიღით
export const tbDesc = (c: City, l: Lang) => {
  if (c.i !== 4 || l === "en") return "";
  const list = nextDates(!!c.rev, c.i).slice(0, 4);
  if (!list.length) return "";
  const price = (c.rev ? CFG.price.ru : CFG.price.ge) + " " + CFG.cur + " (" + RUB + " ₽)";
  const w = wdays(c.rev ? CFG.days.ru : CFG.days.ge, l);
  if (l === "ka") return (c.rev ? "მოსკოვი თბილისი" : "თბილისი მოსკოვი") + " ავტობუსი გადის " + w + (c.rev ? atRu("ka") : ", " + CFG.stops[4] + "-ზე") + ". უახლოესი: " + dateList(list, l) + ". ბილეთი " + price + ", 30 კგ ბარგი უფასოა.";
  return "Автобус " + (c.rev ? "Москва — Тбилиси" : "Тбилиси — Москва") + ": отправление " + w + (c.rev ? atRu("ru") : " в " + CFG.stops[4]) + ". Ближайшие рейсы: " + dateList(list, l) + ". Билет " + price + ", 30 кг багажа бесплатно.";
};
const IMQ: Record<Lang, Faq> = {"ka":["ზესტაფონიდან, სამტრედიიდან, წყალტუბოდან ან იმერეთის სხვა ქალაქიდან როგორ ვიმგზავრო?","იმერეთიდან ყველაზე ახლოს ქუთაისის გაჩერებაა: Lukoil, ლადო ასათიანის 98. ზესტაფონიდან, სამტრედიიდან, წყალტუბოდან, ტყიბულიდან, ჭიათურიდან, თერჯოლიდან, ვანიდან, ბაღდათიდან და ხონიდან მგზავრები აქ სხდებიან და აქვე ჩამოდიან."],"ru":["Я из Зестафони, Самтредиа, Цхалтубо или другого города Имерети — где сесть?","Ближайшая остановка для всей Имерети — Кутаиси: Lukoil, ул. Ладо Асатиани, 98. Пассажиры из Зестафони, Самтредиа, Цхалтубо, Ткибули, Чиатуры, Терджолы, Вани, Багдати и Хони садятся и выходят здесь."],"en":["I live in Zestaponi, Samtredia, Tskaltubo or elsewhere in Imereti — where do I board?","The nearest stop for all of Imereti is Kutaisi: Lukoil, 98 Lado Asatiani St. Passengers from Zestaponi, Samtredia, Tskaltubo, Tkibuli, Chiatura, Terjola, Vani, Baghdati and Khoni board and get off here."]};
// თბილისის გვერდი (ყველაზე ხშირად ეძებენ): საიდან გადის და სად ვიყიდო ბილეთი
const TBQ = (lg: Lang): Faq[] => { const d = (l: Lang) => days("ge", l, CFG.stops[4]), t = CFG.stops[4]; const q: Record<Lang, Faq[]> = {
  ka: [["საიდან გადის ავტობუსი თბილისიდან მოსკოვში?", `დავით აღმაშენებლის ხეივანი 29, მარი მარკეტთან. გასვლა: ${d("ka")}, ${t}-ზე.`], ["სად ვიყიდო ავტობუსის ბილეთები თბილისი — მოსკოვი?", "ონლაინ, ამ საიტზე: აირჩიეთ თარიღი და გამოგვიგზავნეთ ჯავშანი WhatsApp-ში (+995 598 80 80 22) ან Telegram-ში (@imeretitour_ge). რეგისტრაცია არ სჭირდება, საკმარისია 25% წინასწარ."],
    // Google-ში ხშირად ეძებენ „თბილისი მოსკოვი მინივენი / მარშუტკა“ და „თბილისი მოსკოვი ამანათი“
    ["მინივენით (მარშუტკით) მიდიხართ თბილისიდან მოსკოვში?", "არა, დიდი ტურისტული ავტობუსით: კონდიციონერი, Wi-Fi, USB დამტენი, 30 კგ ბარგი ერთ მგზავრზე უფასოა. ავტობუსების ნამდვილი ფოტოები „ავტობუსების“ გვერდზეა."],
    ["შეიძლება ამანათის გაგზავნა თბილისიდან მოსკოვში?", "დიახ, იმავე ავტობუსით; ფასი ამანათზეა დამოკიდებული. ამანათს ჩაიბარებთ დავით აღმაშენებლის ხეივანი 29-ში, ავტობუსის გასვლისას, ადრესატი კი მიიღებს მეტრო „ანინოსთან“. წინასწარ მოგვწერეთ WhatsApp-ში ან Telegram-ში."]],
  ru: [["Откуда отправляется автобус из Тбилиси в Москву?", `Аллея Давида Агмашенебели 29, у «Мари маркет». Отправление: ${d("ru")}, в ${t}.`], ["Где купить билет на автобус Тбилиси — Москва?", "Онлайн на этом сайте: выберите дату и отправьте заявку в WhatsApp (+995 598 80 80 22) или Telegram (@imeretitour_ge). Регистрация не нужна, достаточно предоплаты 25%."],
    ["Это маршрутка (микроавтобус) или большой автобус?", "Большой туристический автобус: кондиционер, Wi-Fi, USB-зарядка, 30 кг багажа на человека бесплатно. Настоящие фото — на странице «Автобусы»."],
    ["Можно отправить посылку из Тбилиси в Москву?", "Да, этим же автобусом; цена зависит от посылки. Посылку сдают на Аллее Агмашенебели 29 при отправлении автобуса, получатель забирает её у метро «Аннино». Напишите заранее в WhatsApp или Telegram."]],
  en: [["Where does the Tbilisi — Moscow bus leave from?", `29 Davit Aghmashenebeli Alley, by Mari Market. Departures: ${d("en")}, ${t}.`], ["Where can I buy a Tbilisi — Moscow bus ticket?", "Online on this website: pick a date and send the request on WhatsApp (+995 598 80 80 22) or Telegram (@imeretitour_ge). No sign-up, only 25% prepayment."],
    ["Is it a minivan or a full-size bus?", "A full-size coach: air conditioning, Wi-Fi, USB charging, 30 kg of luggage per passenger free. Real photos are on the Buses page."],
    ["Can I send a parcel from Tbilisi to Moscow?", "Yes, on the same bus; the price depends on the parcel. Hand it over at 29 Aghmashenebeli Alley when the bus leaves; the recipient collects it at Annino metro in Moscow. Message us on WhatsApp or Telegram first."]]
}; return q[lg]; };
// მოსკოვი → თბილისი (Google-ში: „მოსკოვი თბილისი ავტობუსი“, „москва тбилиси автобус“): საიდან გადის და სად ვიყიდო ბილეთი
const TBQR = (lg: Lang): Faq[] => { const w = (l: Lang) => days("ru", l); const q: Record<Lang, Faq[]> = {
  ka: [["საიდან გადის ავტობუსი მოსკოვიდან თბილისში?", `მეტრო „ანინოსთან“ (МКАД 33 კმ, владение 6, стр. 5). გასვლა: ${w("ka")}.`], ["სად ვიყიდო ავტობუსის ბილეთი მოსკოვი — თბილისი?", "ონლაინ, ამ საიტზე: აირჩიეთ თარიღი და გამოგვიგზავნეთ ჯავშანი WhatsApp-ში (+995 598 80 80 22) ან Telegram-ში (@imeretitour_ge). რეგისტრაცია არ სჭირდება, საკმარისია 25% წინასწარ."],
    ["მინივენით (მარშუტკით) მიდიხართ მოსკოვიდან თბილისში?", "არა, დიდი ტურისტული ავტობუსით: კონდიციონერი, Wi-Fi, USB დამტენი, 30 კგ ბარგი ერთ მგზავრზე უფასოა. ავტობუსების ნამდვილი ფოტოები „ავტობუსების“ გვერდზეა."]],
  ru: [["Откуда отправляется автобус из Москвы в Тбилиси?", `У метро «Аннино» (МКАД 33 км, владение 6, стр. 5). Отправление: ${w("ru")}.`], ["Где купить билет на автобус Москва — Тбилиси?", "Онлайн на этом сайте: выберите дату и отправьте заявку в WhatsApp (+995 598 80 80 22) или Telegram (@imeretitour_ge). Регистрация не нужна, достаточно предоплаты 25%."],
    ["Это маршрутка (микроавтобус) или большой автобус?", "Большой туристический автобус: кондиционер, Wi-Fi, USB-зарядка, 30 кг багажа на человека бесплатно. Настоящие фото — на странице «Автобусы»."]],
  en: [["Where does the Moscow — Tbilisi bus leave from?", `Annino metro (MKAD 33 km, vladenie 6, building 5; in Russian: МКАД 33 км, владение 6, стр. 5). Departures: ${w("en")}.`], ["Where can I buy a Moscow — Tbilisi bus ticket?", "Online on this website: pick a date and send the request on WhatsApp (+995 598 80 80 22) or Telegram (@imeretitour_ge). No sign-up, only 25% prepayment."],
    ["Is it a minivan or a full-size bus?", "A full-size coach: air conditioning, Wi-Fi, USB charging, 30 kg of luggage per passenger free. Real photos are on the Buses page."]]
}; return q[lg]; };
// Yandex/Google-ში ხშირად ეძებენ: „откуда отправляется“, „куда из Грузии приходит автобус“, „все остановки“,
// „маршрутка“. თბილისის გვერდებზე „საიდან გადის“ და „მარშუტკა“ უკვე TBQ/TBQR-შია, იქ არ ვიმეორებთ.
const MOREQ = (c: City, l: Lang): Faq[] => {
  const n = c.n[l], tb = c.i === 4;
  const stops = STOPS.map((s, i) => s[1][l] + " " + (CFG.stops[i] || s[0])).join(", ");
  const back = [...STOPS].reverse().map(s => s[1][l]).join(", ");
  const w = days("ru", l);
  const bus: Record<Lang, Faq> = {
    ka: ["მინივენია (მარშუტკა) თუ დიდი ავტობუსი?", "დიდი ტურისტული ავტობუსი: კონდიციონერი, USB დამტენი, 30 კგ ბარგი ერთ მგზავრზე უფასოა. ავტობუსების ნამდვილი ფოტოები „ავტობუსების“ გვერდზეა."],
    ru: ["Это маршрутка (микроавтобус) или большой автобус?", "Большой туристический автобус: кондиционер, USB-зарядка, 30 кг багажа на человека бесплатно. Настоящие фото — на странице «Автобусы»."],
    en: ["Is it a minivan or a full-size bus?", "A full-size coach: air conditioning, USB charging, 30 kg of luggage per passenger free. Real photos are on the Buses page."]
  };
  const extra = tb ? [] : [bus[l]];
  if (c.rev) {
    const from: Record<Lang, Faq> = {
      ka: [`საიდან გადის ავტობუსი მოსკოვიდან ${kaLoc(n)}?`, `მეტრო „ანინოსთან“ (МКАД 33 კმ, владение 6, стр. 5). გასვლა: ${w}. გადაჯდომა არ არის.`],
      ru: [`Откуда отправляется автобус из Москвы в ${n}?`, `От метро «Аннино» (МКАД 33 км, владение 6, стр. 5). Отправление: ${w}. Без пересадок.`],
      en: [`Where does the Moscow — ${n} bus leave from?`, `From Annino metro (MKAD 33 km, vladenie 6, building 5; in Russian: МКАД 33 км, владение 6, стр. 5). Departures: ${w}. No changes.`]
    };
    const down: Record<Lang, Faq> = {
      ka: ["სად ჩერდება ავტობუსი საქართველოში?", `${back}. ჩამოხვალთ თქვენს ქალაქში.`],
      ru: ["Где автобус останавливается в Грузии?", `${back} — выходите в своём городе.`],
      en: ["Where does the bus stop in Georgia?", `${back} — get off in your city.`]
    };
    return (tb ? [] : [from[l]]).concat([down[l]], extra);
  }
  const to: Record<Lang, Faq> = {
    ka: [`სად ჩადის ავტობუსი მოსკოვში ${kaAbl(n)}?`, "მეტრო „ანინოსთან“ (МКАД 33 კმ, владение 6, стр. 5). გზაში დაახლოებით დღე-ნახევარია; რიგი ზემო ლარსზე ან ამინდი შეიძლება გააგრძელოს."],
    ru: [`Куда в Москве приезжает автобус из ${n}?`, "К метро «Аннино» (МКАД 33 км, владение 6, стр. 5). В пути около полутора суток; очередь на Верхнем Ларсе или погода могут задержать."],
    en: [`Where does the bus from ${n} arrive in Moscow?`, "At Annino metro (MKAD 33 km, vladenie 6, building 5; in Russian: МКАД 33 км, владение 6, стр. 5). The trip takes about a day and a half; the queue at Upper Lars or the weather can make it longer."]
  };
  const all: Record<Lang, Faq> = {
    ka: [`რა გაჩერებები აქვს ავტობუსს ${n} — მოსკოვი?`, `${stops}; შემდეგ ზემო ლარსი და მოსკოვი, მეტრო „ანინო“. ასვლა ნებისმიერ გაჩერებაზე შეიძლება.`],
    ru: [`Какие остановки у автобуса ${n} — Москва?`, `${stops}; дальше КПП Верхний Ларс и Москва, метро «Аннино». Сесть можно на любой из этих остановок.`],
    en: [`What are the stops on the ${n} — Moscow bus?`, `${stops}; then the Upper Lars checkpoint and Moscow, Annino metro. You can board at any of them.`]
  };
  return [to[l], all[l], ...extra];
};
export const faqOf = (c: City, l: Lang, t: RouteText): Faq[] => (t.faq.filter(Boolean) as Faq[]).concat(c.i === 3 ? [IMQ[l]] : [], c.i === 4 && !c.rev ? TBQ(l) : [], c.i === 4 && c.rev ? TBQR(l) : [], MOREQ(c, l));
