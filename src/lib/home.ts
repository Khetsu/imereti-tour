// მთავარი გვერდის ტექსტი Google-ისთვის და AI-სთვის, „სასარგებლო სტატიების“ ბლოკი და ძირის მარშრუტების მენიუ
import { TX } from "./i18n";
import { esc, STOPSMAP, type Lang } from "./site";
import { RUB, PR, KG, days, geAll } from "./schedule";
import { CITY, CITYR, RT, RTR, type Faq } from "./routes";

// მთავარი გვერდის ტექსტი Google-ისთვის და AI-სთვის: რას ეძებენ ხალხი (ბილეთი, ფასი, განრიგი, რამდენ ხანს მივდივართ, ამანათი)
// ---------------------------------------------------------------------
export const HOMESEO: Record<Lang, { k: string; h: string; p: string[]; rH: string; qH: string; q: Faq[] }> = {
  ka: {
    k: "ყველაფერი მგზავრობაზე", h: "ავტობუსი საქართველო — მოსკოვი: ბილეთები, ფასი, განრიგი",
    p: [`„იმერეთი ტური“ — რეგულარული ავტობუსი საქართველოსა და მოსკოვს შორის. საქართველოდან მოსკოვში ავტობუსი გადის: ${geAll("ka")}; მოსკოვიდან საქართველოში: ${days("ru", "ka")}. გაჩერებები საქართველოში: ბათუმი, ქობულეთი, ფოთი, ქუთაისი და თბილისი; მოსკოვში — მეტრო „ანინო“ (МКАД 33 კმ). მარშრუტი ზემო ლარსის გავლით მიდის, გზაში დაახლოებით დღე-ნახევარია.`,
      `ბილეთი ავტობუსზე საქართველო — მოსკოვი ღირს ${PR} ლარი (${RUB} ₽) ნებისმიერი ქალაქიდან. 30 კგ ბარგი ერთ მგზავრზე უფასოა, დამატებით — ${KG} ლარი 1 კგ. ავტობუსებში არის კონდიციონერი, Wi-Fi და USB დამტენი. ადგილის დასაჯავშნად აირჩიე თარიღი და გაჩერება ზემოთ ფორმაში და გამოგვიგზავნე WhatsApp-ში — რეგისტრაცია არ სჭირდება, საკმარისია 25% წინასწარ.`,
      `ამავე ავტობუსით ვგზავნით ამანათებს მოსკოვში და მოსკოვიდან საქართველოში — ${KG} ლარი 1 კგ. ამანათს ავტობუსის გაჩერებაზე გადმოგვცემთ, ადრესატი კი დანიშნულების ადგილას იღებს.`],
    rH: "პოპულარული მიმართულებები", qH: "ხშირი კითხვები ავტობუსზე საქართველო — მოსკოვი",
    q: [["რომელია „იმერეთი ტურის“ ოფიციალური საიტი და ნომერი?", "ოფიციალური საიტია www.imeretitour.com, ტელეფონი და WhatsApp: +995 598 80 80 22."], [`რა ღირს ავტობუსის ბილეთი მოსკოვამდე?`, `${PR} ლარი (${RUB} ₽) ერთ ადგილზე — ბათუმიდან, ქობულეთიდან, ფოთიდან, ქუთაისიდან ან თბილისიდან. 30 კგ ბარგი უფასოა.`],
      ["რამდენ ხანს მივდივართ ავტობუსით მოსკოვამდე?", "დაახლოებით დღე-ნახევარი. დრო დამოკიდებულია ზემო ლარსზე რიგსა და ამინდზე."],
      ["რომელ დღეებში გადის ავტობუსი მოსკოვში?", `საქართველოდან: ${geAll("ka")}. მოსკოვიდან: ${days("ru", "ka")}.`],
      ["საიდან გადის ავტობუსი მოსკოვში?", "მოსკოვში ავტობუსი დგას მეტრო „ანინოსთან“ (МКАД 33 კმ, владение 6, стр. 5). ქუთაისში — Lukoil, ლადო ასათიანის 98."],
      ["შემიძლია ამანათის გაგზავნა მოსკოვში?", `დიახ, ორივე მიმართულებით — ${KG} ლარი 1 კგ.`],
      ["როგორ დავჯავშნო ბილეთი?", "საიტზე აირჩიეთ თარიღი და გაჩერება და გამოგვიგზავნეთ WhatsApp-ში, ან დაგვირეკეთ: +995 598 80 80 22."]]
  },
  ru: {
    k: "Всё о поездке", h: "Автобус Москва — Грузия: билеты, цена, расписание",
    p: [`«Имерети Тур» — регулярный автобус между Москвой и Грузией. Из Москвы автобус отправляется: ${days("ru", "ru")}; из Грузии в Москву: ${geAll("ru")}. Посадка в Москве — у метро «Аннино» (МКАД 33 км). Остановки в Грузии: Тбилиси, Кутаиси, Поти, Кобулети и Батуми. Маршрут идёт через КПП Верхний Ларс, в пути около полутора суток.`,
      `Билет на автобус Москва — Грузия стоит ${PR} лари (${RUB} ₽) до любого города маршрута. 30 кг багажа на человека — бесплатно, сверх нормы — ${KG} лари за кг. В автобусах кондиционер, Wi-Fi и USB-зарядка. Чтобы купить билет, выберите дату и остановку в форме выше и отправьте заявку в WhatsApp — без регистрации, достаточно предоплаты 25%. При отмене деньги возвращаем.`,
      `Этим же автобусом мы перевозим посылки из Москвы в Грузию и из Грузии в Москву — ${KG} лари за кг. Посылку передают на остановке автобуса, получатель забирает её в пункте назначения.`],
    rH: "Популярные направления", qH: "Частые вопросы об автобусе Москва — Грузия",
    q: [["Какой официальный сайт и номер «Имерети Тур»?", "Официальный сайт — www.imeretitour.com, телефон и WhatsApp: +995 598 80 80 22."], ["Сколько стоит билет на автобус Москва — Грузия?", `${PR} лари (${RUB} ₽) за место до Тбилиси, Кутаиси, Поти, Кобулети или Батуми. 30 кг багажа — бесплатно.`],
      ["Сколько ехать на автобусе из Москвы в Грузию?", "Около полутора суток. Время зависит от очереди на Верхнем Ларсе и погоды."],
      ["В какие дни ходит автобус?", `Из Москвы: ${days("ru", "ru")}. Из Грузии: ${geAll("ru")}.`],
      ["Откуда отправляется автобус в Москве?", "От метро «Аннино» (МКАД 33 км, владение 6, стр. 5)."],
      ["Можно отправить посылку в Грузию из Москвы?", `Да, в обе стороны — ${KG} лари за кг.`],
      ["Как купить билет?", "Выберите дату и остановку на сайте и отправьте заявку в WhatsApp или позвоните: +995 598 80 80 22."]]
  },
  en: {
    k: "About the trip", h: "Georgia — Moscow bus: tickets, price, schedule",
    p: [`Imereti Tour runs a regular bus between Georgia and Moscow. From Georgia to Moscow: ${geAll("en")}; from Moscow to Georgia: ${days("ru", "en")}. Stops in Georgia: Batumi, Kobuleti, Poti, Kutaisi and Tbilisi; in Moscow the bus stops at Annino metro (MKAD 33 km). The route crosses the border at Upper Lars and takes about a day and a half.`,
      `A Georgia — Moscow bus ticket costs ${PR} GEL (${RUB} RUB) from any city on the route. 30 kg of luggage per person is free, extra is ${KG} GEL per kg. The coaches have air conditioning, Wi-Fi and USB charging. To book, pick a date and stop in the form above and send it on WhatsApp — no sign-up, only 25% prepayment.`,
      `The same bus carries parcels from Georgia to Moscow and back — ${KG} GEL per kg. You hand the parcel over at the bus stop and the recipient collects it at the destination.`],
    rH: "Popular routes", qH: "Georgia — Moscow bus: FAQ",
    q: [["What is the official Imereti Tour website and phone number?", "The official website is www.imeretitour.com; phone and WhatsApp: +995 598 80 80 22."], ["How much is a bus ticket from Georgia to Moscow?", `${PR} GEL (${RUB} RUB) per seat from Batumi, Kobuleti, Poti, Kutaisi or Tbilisi. 30 kg of luggage free.`],
      ["How long is the bus trip to Moscow?", "About a day and a half, depending on the queue at Upper Lars and the weather."],
      ["Which days does the bus run?", `From Georgia: ${geAll("en")}. From Moscow: ${days("ru", "en")}.`],
      ["Where does the bus stop in Moscow?", "At Annino metro station (MKAD 33 km, vladenie 6, building 5)."],
      ["Can I send a parcel to Moscow?", `Yes, both ways — ${KG} GEL per kg.`],
      ["How do I book?", "Pick a date and stop on the website and send the request on WhatsApp, or call +995 598 80 80 22."]]
  }
};
export function homeSeo(l: Lang, LB: string): string {
  const t = HOMESEO[l];
  const links = CITYR.map(c => `<a href="${LB}bus/${c.slug}/">${esc((l === "ka" ? "ავტობუსი " : l === "ru" ? "Автобус " : "Bus ") + RTR[l](c).h1)}</a>`)
    .concat(CITY.map(c => `<a href="${LB}bus/${c.slug}/">${esc((l === "ka" ? "ავტობუსი " : l === "ru" ? "Автобус " : "Bus ") + RT[l](c).h1)}</a>`)).join("");
  return `<section class="band" id="about">
        <div class="w narrow">
          <div class="head"><span class="kicker">${esc(t.k)}</span><h2>${esc(t.h)}</h2></div>
          <article class="prose art">${t.p.map(x => `<p>${esc(x)}</p>`).join("")}</article>
          <h3 class="h2">${esc(t.rH)}</h3>
          <div class="rt-other">${links}</div>
          <h3 class="h2">${esc(t.qH)}</h3>
          <div class="faq f3d">${t.q.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}</div>
        </div>
      </section>`;
}
export const GUIDES = "<div class=\"gd rv\"><div class=\"head\"><span class=\"kicker\" data-i=\"gdK\"></span><h2 data-i=\"gdH\"></h2></div><div class=\"gdl\"><a class=\"gdc gdc0\" data-href=\"new-year\"><span class=\"gdi\" aria-hidden=\"true\">🎄</span><span class=\"gdx\"><b data-i=\"gd0\"></b><small data-i=\"gd0t\"></small></span><svg class=\"gda\"><use href=\"#i-arrow\"/></svg></a><a class=\"gdc gdc1\" data-href=\"charter\"><span class=\"gdi\" aria-hidden=\"true\">🚌</span><span class=\"gdx\"><b data-i=\"gd1\"></b><small data-i=\"gd1t\"></small></span><svg class=\"gda\"><use href=\"#i-arrow\"/></svg></a><a class=\"gdc gdc2\" data-href=\"lars\"><span class=\"gdi\" aria-hidden=\"true\">🛂</span><span class=\"gdx\"><b data-i=\"gd2\"></b><small data-i=\"gd2t\"></small></span><svg class=\"gda\"><use href=\"#i-arrow\"/></svg></a><a class=\"gdc gdc3\" data-href=\"parcel-guide\"><span class=\"gdi\" aria-hidden=\"true\">📦</span><span class=\"gdx\"><b data-i=\"gd3\"></b><small data-i=\"gd3t\"></small></span><svg class=\"gda\"><use href=\"#i-arrow\"/></svg></a></div></div>";
export const routesNav = (l: Lang, LB: string) => `<nav class="w ft-routes" aria-label="Routes">${CITY.map(c => `<a href="${LB}bus/${c.slug}/">${esc(RT[l](c).h1)}</a>`).join("")}${CITYR.map(c => `<a href="${LB}bus/${c.slug}/">${esc(RTR[l](c).h1)}</a>`).join("")}<a href="${LB}travel-guide/">${esc(TX[l].tgN)}</a><a href="${LB}new-year/">${esc(TX[l].nyN)}</a><a href="${LB}charter/">${esc(TX[l].cpH)}</a><a href="${LB}lars/">${esc(TX[l].laN)}</a><a href="${LB}how-to-get/">${esc(TX[l].hgN)}</a><a href="${LB}lars-status/">${esc(TX[l].lsN)}</a><a href="${LB}imereti/">${esc(TX[l].imN)}</a><a href="${LB}parcel-guide/">${esc(TX[l].pgN)}</a><a href="${esc(STOPSMAP)}" target="_blank" rel="noopener">${esc(TX[l].smN)}</a></nav>`;
