// <meta name="keywords">: ფრაზები Google Search Console-ისა და Yandex Webmaster-ის ნამდვილი მოთხოვნებიდან (12.2026).
// Google ამ ველს არ კითხულობს; მთავარი მაინც გვერდის ტექსტი და FAQ-ია. კონკურენტების სახელებს არ ვწერთ.
import { STOPS } from "./i18n";
import type { Lang } from "./site";
import type { City } from "./routes";

type K = Record<Lang, string>;
const kaAbl = (n: string) => n + "დან", kaLoc = (n: string) => n.replace(/ი$/, "") + "ში";
const CITIES = (l: Lang) => STOPS.map(s => s[1][l]).join(", ");

const BRAND: K = { ka: "იმერეთი ტური", ru: "Имерети Тур", en: "Imereti Tour" };

const PAGE: Record<string, K> = {
  home: {
    ka: "ავტობუსი მოსკოვში, საქართველო მოსკოვი ავტობუსი, მოსკოვი საქართველო ავტობუსი, ავტობუსის ბილეთი, თბილისი მოსკოვი, ქუთაისი მოსკოვი, ბათუმი მოსკოვი, ამანათი მოსკოვში",
    ru: "автобус Москва Грузия, автобус в Грузию из Москвы, автобус Грузия Москва, автобус Москва Тбилиси, автобус Москва Батуми, билет на автобус, расписание и цена, посылки в Грузию",
    en: "Georgia Moscow bus, bus to Moscow from Georgia, Tbilisi Moscow bus, Batumi Moscow bus, bus tickets, parcels to Moscow"
  },
  charter: {
    ka: "ავტობუსის დაქირავება, ავტობუსის ქირაობა, ავტობუსების გაქირავება, ავტობუსის ქირაობა თბილისში, ავტობუსი ბათუმში ქირით, ტრანსფერი, ექსკურსია ავტობუსით",
    ru: "аренда автобуса, аренда автобуса в Грузии, аренда автобуса Тбилиси, заказ автобуса, аренда автобуса Батуми, аренда автобуса в Европу",
    en: "bus rental Georgia, rent a bus in Tbilisi, tour bus rental, coach hire Georgia, bus rental Batumi"
  },
  parcels: {
    ka: "ამანათი მოსკოვში, ამანათი მოსკოვიდან საქართველოში, თბილისი მოსკოვი ამანათი, ამანათის გაგზავნა რუსეთში",
    ru: "посылка в Грузию из Москвы, доставка в Грузию, отправить вещи в Грузию, перевозка посылок Россия Грузия, отправить посылку автобусом",
    en: "parcel delivery Moscow Georgia, send a parcel from Moscow to Georgia, parcels by bus"
  },
  "parcel-guide": {
    ka: "როგორ გავაგზავნო ამანათი მოსკოვში, ამანათი ავტობუსით",
    ru: "как отправить посылку в Грузию, посылка из России в Грузию, передать посылку автобусом",
    en: "how to send a parcel to Georgia, sending parcels by bus"
  },
  schedule: {
    ka: "ავტობუსის განრიგი, ავტობუსების განრიგი, მოსკოვის ავტობუსი როდის გადის",
    ru: "расписание автобусов Москва Грузия, расписание автобусов Москва Тбилиси, когда автобус в Грузию",
    en: "bus schedule Georgia Moscow, departure days"
  },
  "how-to-get": {
    ka: "მოსკოვიდან საქართველოში როგორ ჩავიდე, ავტობუსი თუ თვითმფრინავი",
    ru: "как добраться из Москвы в Грузию, как доехать в Грузию на автобусе, поезд самолёт или автобус",
    en: "how to get from Moscow to Georgia, bus or flight to Georgia"
  },
  "travel-guide": {
    ka: "რამდენ ხანს გრძელდება მგზავრობა მოსკოვამდე, ბარგი ავტობუსში",
    ru: "сколько ехать на автобусе до Грузии, время в пути Москва Тбилиси, багаж в автобусе",
    en: "how long is the bus from Georgia to Moscow, travel time"
  },
  faq: {
    ka: "ავტობუსი მოსკოვი ხშირი კითხვები, ბილეთის ფასი, საბუთები რუსეთში",
    ru: "вопросы про автобус в Грузию, цена билета, документы на границе",
    en: "Georgia Moscow bus questions, ticket price, documents"
  },
  buses: {
    ka: "ავტობუსის ფოტოები, კომფორტული ავტობუსი მოსკოვში",
    ru: "автобус в Грузию фото, комфортабельный автобус Москва Грузия",
    en: "Georgia Moscow coach photos, comfortable bus"
  },
  lars: {
    ka: "ზემო ლარსი, ლარსის საბაჟო, ლარსის გამშვები პუნქტი",
    ru: "Верхний Ларс, что такое Верхний Ларс, КПП Верхний Ларс где находится, документы на границе",
    en: "Upper Lars checkpoint, Georgia Russia border crossing"
  },
  "lars-status": {
    ka: "ზემო ლარსი დღეს, ლარსის გზა ღიაა თუ დაკეტილი",
    ru: "Верхний Ларс сегодня, открыт ли Ларс сейчас, Ларс открыт, что такое Верхний Ларс, Ларс это, обстановка на Ларсе",
    en: "Upper Lars today, is the Georgia Russia border open, what is Upper Lars, Upper Lars checkpoint, Larsi"
  },
  imereti: {
    ka: "ავტობუსი მოსკოვი ზესტაფონი, სამტრედია მოსკოვი, წყალტუბო მოსკოვი, ტყიბული",
    ru: "автобус Москва Зестафони, Самтредиа Москва, Цхалтубо автобус",
    en: "bus to Zestaponi, Samtredia, Tskaltubo from Moscow"
  },
  "new-year": {
    ka: "ახალი წელი სახლში, დეკემბერი იანვარი ავტობუსი მოსკოვიდან",
    ru: "автобус в Грузию на Новый год, билеты Москва Грузия декабрь январь",
    en: "New Year bus Moscow Georgia"
  },
  info: {
    ka: "ჯავშნის გაუქმება, თანხის დაბრუნება, პირობები",
    ru: "отмена брони, возврат денег за билет на автобус",
    en: "cancellation and refund terms"
  }
};

// ქალაქების გვერდები: bus/… (მიმართულებების მიხედვით) და parcels/<ქალაქი>/
function cityWords(c: City, l: Lang): string {
  const n = c.n[l], alt = c.i === 1 && l === "ru" ? ", Кабулети" : "";
  if (c.pc) return {
    ka: `ამანათი მოსკოვიდან ${kaLoc(n)}, ამანათი ${kaAbl(n)} მოსკოვში`,
    ru: `посылка Москва ${n}, отправить вещи из Москвы в ${n}, доставка посылок в ${n}`,
    en: `parcel Moscow ${n}, send a parcel to ${n}`
  }[l] + alt;
  if (c.rev) return {
    ka: `მოსკოვი ${n} ავტობუსი, ავტობუსი მოსკოვიდან ${kaLoc(n)}, მოსკოვი ${n} ბილეთი`,
    ru: `автобус Москва ${n}, автобус в ${n} из Москвы, Москва ${n} расписание цена, автобус Москва ${n} Аннино, как добраться из Москвы в ${n}, купить билет на автобус Москва ${n}`,
    en: `Moscow ${n} bus, bus from Moscow to ${n}, Moscow to ${n} by bus`
  }[l] + alt;
  return {
    ka: `${n} მოსკოვი ავტობუსი, ავტობუსი ${kaAbl(n)} მოსკოვში, ${n} მოსკოვი ბილეთი, ავტობუსის ბილეთები ${n} მოსკოვი, ${n} მოსკოვი ამანათი, ${n} მოსკოვი მარშუტკა, ${n} მოსკოვი მინივენი`,
    ru: `автобус ${n} Москва, автобус из ${n} в Москву, ${n} Москва расписание цена, ${n} Москва маршрутка, передать посылку ${n} Москва`,
    en: `${n} Moscow bus, bus from ${n} to Moscow, ${n} Moscow bus ticket`
  }[l] + alt;
}

export function keywordsOf(id: string, l: Lang, city?: City): string {
  const words = city ? cityWords(city, l) : PAGE[id]?.[l];
  if (!words) return "";
  const tail = id === "home" && !city ? `, ${CITIES(l)}` : "";
  return `${words}${tail}, ${BRAND[l]}`;
}
