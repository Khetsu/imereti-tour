import type { Lang } from "./site";
import { RUB, PR, CFG, days, geAll } from "./schedule";
import { STOPS } from "./i18n";
import type { Faq } from "./routes";

// გაჩერებები დროებით: „ბათუმი 00:00, ქობულეთი 01:00 …“ (დრო schedule-config.js-დან)
const stopTimes = (l: Lang) => STOPS.map((s, i) => s[1][l] + " " + CFG.stops[i]).join(", ");

// მთავარი გვერდის ტექსტი Google-ისთვის და AI-სთვის: რას ეძებენ ხალხი (ბილეთი, ფასი, განრიგი, რამდენ ხანს მივდივართ, ამანათი)
// ---------------------------------------------------------------------
export const HOMESEO: Record<Lang, { k: string; h: string; p: string[]; rH: string; qH: string; q: Faq[] }> = {
  ka: {
    k: "ყველაფერი მგზავრობაზე", h: "ავტობუსი საქართველო — მოსკოვი: ბილეთები, ფასი, განრიგი",
    p: [`„იმერეთი ტური“ — რეგულარული ავტობუსი საქართველოსა და მოსკოვს შორის. საქართველოდან მოსკოვში ავტობუსი გადის: ${geAll("ka")}; მოსკოვიდან საქართველოში: ${days("ru", "ka")}. გაჩერებები საქართველოში: ბათუმი, ქობულეთი, ფოთი, ქუთაისი და თბილისი; მოსკოვში — მეტრო „ანინო“ (МКАД 33 კმ). მარშრუტი ზემო ლარსის გავლით მიდის, გზაში დაახლოებით დღე-ნახევარია.`,
      `ბილეთი ავტობუსზე საქართველო — მოსკოვი ღირს ${PR} ლარი (${RUB} ₽) ნებისმიერი ქალაქიდან. 30 კგ ბარგი ერთ მგზავრზე უფასოა, დამატებით — 10 ლარი 1 კგ. ავტობუსებში არის კონდიციონერი, Wi-Fi და USB დამტენი. ადგილის დასაჯავშნად აირჩიე თარიღი და გაჩერება ზემოთ ფორმაში და გამოგვიგზავნე WhatsApp-ში — რეგისტრაცია არ სჭირდება, საკმარისია 25% წინასწარ.`,
      `ამავე ავტობუსით ვგზავნით ამანათებს მოსკოვში და მოსკოვიდან საქართველოში; ფასი ამანათზეა დამოკიდებული, წინასწარ შეგითანხმებთ WhatsApp-ში. ამანათს ავტობუსის გაჩერებაზე გადმოგვცემთ, ადრესატი კი დანიშნულების ადგილას იღებს.`,
      `ავტობუსი თბილისი — მოსკოვი, ქუთაისი — მოსკოვი, ბათუმი — მოსკოვი, ქობულეთი — მოსკოვი და ფოთი — მოსკოვი ერთი მარშრუტია: ბათუმი — ქობულეთი — ფოთი — ქუთაისი — თბილისი — ზემო ლარსი — მოსკოვი. ბილეთს იღებთ მარშრუტის ნებისმიერი გაჩერებიდან მოსკოვამდე და უკან. განრიგი, ბილეთების ყიდვა, ამანათები და ნივთების გაგზავნა რუსეთსა და საქართველოს შორის — ერთ ოფიციალურ საიტზე.`],
    rH: "პოპულარული მიმართულებები", qH: "ხშირი კითხვები ავტობუსზე საქართველო — მოსკოვი",
    q: [["რომელია „იმერეთი ტურის“ ოფიციალური საიტი და ნომერი?", "ოფიციალური საიტია www.imeretitour.com, ტელეფონი და WhatsApp: +995 598 80 80 22."], [`რა ღირს ავტობუსის ბილეთი მოსკოვამდე?`, `${PR} ლარი (${RUB} ₽) ერთ ადგილზე — ბათუმიდან, ქობულეთიდან, ფოთიდან, ქუთაისიდან ან თბილისიდან. 30 კგ ბარგი უფასოა.`],
      ["რამდენ ხანს მივდივართ ავტობუსით მოსკოვამდე?", "დაახლოებით დღე-ნახევარი. დრო დამოკიდებულია ზემო ლარსზე რიგსა და ამინდზე."],
      ["რომელ დღეებში გადის ავტობუსი მოსკოვში?", `საქართველოდან: ${geAll("ka")}. მოსკოვიდან: ${days("ru", "ka")}.`],
      ["საიდან გადის ავტობუსი მოსკოვში?", "მოსკოვში ავტობუსი დგას მეტრო „ანინოსთან“ (МКАД 33 კმ, владение 6, стр. 5). ქუთაისში — Lukoil, ლადო ასათიანის 98."],
      ["შემიძლია ამანათის გაგზავნა მოსკოვში?", `დიახ, ორივე მიმართულებით. ფასი ამანათზეა დამოკიდებული — მოგვწერეთ WhatsApp-ში.`],
      ["როგორ დავჯავშნო ბილეთი?", "საიტზე აირჩიეთ თარიღი და გაჩერება და გამოგვიგზავნეთ WhatsApp-ში, ან დაგვირეკეთ: +995 598 80 80 22."],
      ["ავტობუსი თბილისი — მოსკოვი ღამით გადის?", `დიახ, საქართველოდან ღამის რეისია. გაჩერებების დრო საქართველოში: ${stopTimes("ka")}. მოსკოვიდან საქართველოში ავტობუსი გადის: ${days("ru", "ka")}.`],
      ["ქუთაისი, ბათუმი და თბილისი — ერთი ავტობუსია მოსკოვამდე?", "დიახ, მარშრუტი ერთია: ბათუმი — ქობულეთი — ფოთი — ქუთაისი — თბილისი — ზემო ლარსი — მოსკოვი. ბილეთი ღირს იგივე ნებისმიერი გაჩერებიდან."],
      ["როგორ გავაგზავნო ამანათი ან ნივთები რუსეთში (ან საქართველოში)?", "ამავე ავტობუსით, ორივე მიმართულებით. ჩაბარება ავტობუსის გაჩერებაზე, ადრესატი იღებს დანიშნულების ადგილას. ფასი ამანათზეა დამოკიდებული — მოგვწერეთ WhatsApp-ში ან Telegram-ში (@imeretitour_ge)."],
      ["გადის ავტობუსი ზამთარში, ზემო ლარსი ხომ არ არის დაკეტილი?", "რეისები ზამთარშიც გადის. ზემო ლარსის გზა ამინდის გამო დროებით შეიძლება დაიკეტოს — ასეთ შემთხვევაში მგზავრებს წინასწარ ვაფრთხილებთ. გზის ახლანდელი ცნობა იხილეთ გვერდზე „ზემო ლარსი დღეს“."]]
  },
  ru: {
    k: "Всё о поездке", h: "Автобус Москва — Грузия: билеты, цена, расписание",
    p: [`«Имерети Тур» — регулярный автобус между Москвой и Грузией. Из Москвы автобус отправляется: ${days("ru", "ru")}; из Грузии в Москву: ${geAll("ru")}. Посадка в Москве — у метро «Аннино» (МКАД 33 км). Остановки в Грузии: Тбилиси, Кутаиси, Поти, Кобулети и Батуми. Маршрут идёт через КПП Верхний Ларс, в пути около полутора суток.`,
      `Билет на автобус Москва — Грузия стоит ${PR} лари (${RUB} ₽) до любого города маршрута. 30 кг багажа на человека — бесплатно, сверх нормы — 10 лари за кг. В автобусах кондиционер, Wi-Fi и USB-зарядка. Чтобы купить билет, выберите дату и остановку в форме выше и отправьте заявку в WhatsApp — без регистрации, достаточно предоплаты 25%.`,
      `Этим же автобусом мы перевозим посылки из Москвы в Грузию и из Грузии в Москву; цена зависит от посылки и согласуется заранее в WhatsApp. Посылку передают на остановке автобуса, получатель забирает её в пункте назначения.`,
      `Автобус Москва — Тбилиси, Москва — Кутаиси, Москва — Батуми, Москва — Кобулети и Москва — Поти идёт по одному маршруту: Батуми — Кобулети — Поти — Кутаиси — Тбилиси — Верхний Ларс — Москва. Билет можно взять от любой остановки маршрута до Москвы и обратно. Расписание, покупка билетов, посылки и вещи между Россией и Грузией — на одном официальном сайте.`],
    rH: "Популярные направления", qH: "Частые вопросы об автобусе Москва — Грузия",
    q: [["Какой официальный сайт и номер «Имерети Тур»?", "Официальный сайт — www.imeretitour.com, телефон и WhatsApp: +995 598 80 80 22."], ["Сколько стоит билет на автобус Москва — Грузия?", `${PR} лари (${RUB} ₽) за место до Тбилиси, Кутаиси, Поти, Кобулети или Батуми. 30 кг багажа — бесплатно.`],
      ["Сколько ехать на автобусе из Москвы в Грузию?", "Около полутора суток. Время зависит от очереди на Верхнем Ларсе и погоды."],
      ["В какие дни ходит автобус?", `Из Москвы: ${days("ru", "ru")}. Из Грузии: ${geAll("ru")}.`],
      ["Откуда отправляется автобус в Москве?", "От метро «Аннино» (МКАД 33 км, владение 6, стр. 5)."],
      ["Можно отправить посылку в Грузию из Москвы?", `Да, в обе стороны. Цена зависит от посылки — напишите нам в WhatsApp.`],
      ["Как купить билет?", "Выберите дату и остановку на сайте и отправьте заявку в WhatsApp или позвоните: +995 598 80 80 22."],
      ["Как доехать из Москвы в Тбилиси, Кутаиси или Батуми без самолёта?", `Прямым автобусом «Имерети Тур»: отправление ${days("ru", "ru")} от метро «Аннино», в пути около полутора суток. Билет — ${PR} лари (${RUB} ₽), 30 кг багажа бесплатно.`],
      ["Ходит ли автобус из Грузии в Москву ночью?", `Да, из Грузии выезд ночной и утренний: ${stopTimes("ru")}. Из Москвы автобус отправляется: ${days("ru", "ru")}.`],
      ["Как отправить вещи или посылку в Грузию из России (и обратно)?", "Тем же автобусом, в обе стороны: сдайте посылку на остановке к отправлению, получатель заберёт её в пункте назначения. Это не курьерская доставка до двери. Цена зависит от посылки — напишите в WhatsApp или Telegram (@imeretitour_ge)."],
      ["Какая компания возит пассажиров и посылки Москва — Грузия?", "«Имерети Тур»: регулярные автобусные рейсы между Москвой и Грузией, два раза в неделю в каждую сторону; пассажиры и посылки едут одним автобусом. Официальный сайт — www.imeretitour.com."],
      ["Ходит ли автобус зимой, не закрыт ли Верхний Ларс?", "Рейсы идут и зимой. Дорогу через Верхний Ларс из-за погоды иногда временно закрывают — в таком случае мы предупреждаем пассажиров заранее. Актуальная обстановка — на странице «Верхний Ларс сейчас»."]]
  },
  en: {
    k: "About the trip", h: "Georgia — Moscow bus: tickets, price, schedule",
    p: [`Imereti Tour runs a regular bus between Georgia and Moscow. From Georgia to Moscow: ${geAll("en")}; from Moscow to Georgia: ${days("ru", "en")}. Stops in Georgia: Batumi, Kobuleti, Poti, Kutaisi and Tbilisi; in Moscow the bus stops at Annino metro (MKAD 33 km). The route crosses the border at Upper Lars and takes about a day and a half.`,
      `A Georgia — Moscow bus ticket costs ${PR} GEL (${RUB} RUB) from any city on the route. 30 kg of luggage per person is free, extra is 10 GEL per kg. The coaches have air conditioning, Wi-Fi and USB charging. To book, pick a date and stop in the form above and send it on WhatsApp — no sign-up, only 25% prepayment.`,
      `The same bus carries parcels from Georgia to Moscow and back; the price depends on the parcel and is agreed in advance on WhatsApp. You hand the parcel over at the bus stop and the recipient collects it at the destination.`,
      `The Tbilisi — Moscow, Kutaisi — Moscow, Batumi — Moscow, Kobuleti — Moscow and Poti — Moscow buses are one route: Batumi — Kobuleti — Poti — Kutaisi — Tbilisi — Upper Lars — Moscow. You can take a ticket from any stop on the route to Moscow and back. Schedule, tickets, parcels and belongings between Russia and Georgia — all on one official website.`],
    rH: "Popular routes", qH: "Georgia — Moscow bus: FAQ",
    q: [["What is the official Imereti Tour website and phone number?", "The official website is www.imeretitour.com; phone and WhatsApp: +995 598 80 80 22."], ["How much is a bus ticket from Georgia to Moscow?", `${PR} GEL (${RUB} RUB) per seat from Batumi, Kobuleti, Poti, Kutaisi or Tbilisi. 30 kg of luggage free.`],
      ["How long is the bus trip to Moscow?", "About a day and a half, depending on the queue at Upper Lars and the weather."],
      ["Which days does the bus run?", `From Georgia: ${geAll("en")}. From Moscow: ${days("ru", "en")}.`],
      ["Where does the bus stop in Moscow?", "At Annino metro station (MKAD 33 km, vladenie 6, building 5)."],
      ["Can I send a parcel to Moscow?", `Yes, both ways. The price depends on the parcel — message us on WhatsApp.`],
      ["How do I book?", "Pick a date and stop on the website and send the request on WhatsApp, or call +995 598 80 80 22."],
      ["How do I get from Moscow to Tbilisi, Kutaisi or Batumi without flying?", `By the direct Imereti Tour bus: departures ${days("ru", "en")} from Annino metro, about a day and a half on the road. A ticket is ${PR} GEL (${RUB} RUB), 30 kg of luggage free.`],
      ["Does the bus from Georgia to Moscow run at night?", `Yes, departures from Georgia are at night and in the morning: ${stopTimes("en")}. From Moscow: ${days("ru", "en")}.`],
      ["How do I send belongings or a parcel from Russia to Georgia (and back)?", "On the same bus, both ways: hand the parcel over at the stop before departure and the recipient collects it at the destination. It is not door-to-door courier delivery. The price depends on the parcel — message us on WhatsApp or Telegram (@imeretitour_ge)."],
      ["Which company runs buses with passengers and parcels between Moscow and Georgia?", "Imereti Tour: regular bus trips between Moscow and Georgia, twice a week in each direction; passengers and parcels travel on the same bus. Official website: www.imeretitour.com."],
      ["Does the bus run in winter, is Upper Lars closed?", "Yes, trips run in winter too. The road through Upper Lars is sometimes closed for a while because of weather — we tell passengers in advance. The current situation is on the “Upper Lars now” page."]]
  }
};
