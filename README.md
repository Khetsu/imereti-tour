# იმერეთი ტური — www.imeretitour.com

ავტობუსი საქართველო ⇄ მოსკოვი და ამანათები. საიტი აწყობილია **Astro + TypeScript**-ზე:
კომპონენტებიდან იქმნება 72 სტატიკური გვერდი (3 ენა × 14 გვერდი + 10 ქალაქის მიმართულება).
მზა გვერდებს აწყობს GitHub Action და ინახავს `dist/`-ში; Cloudflare Pages მხოლოდ ტვირთავს მათ.
`dist/` აწყობის შედეგია: ხელით არ შეცვალო (`.gitattributes`-ის გამო GitHub მას ენების სტატისტიკაში არ ითვლის).

## რა სად არის

```
imereti-tour/
├── src/                        ← საიტის წყარო (აქედან იწყობა გვერდები)
│   ├── pages/[...path].astro   ყველა გვერდი: რომელ მისამართზე რომელი ბლოკი ჩანს
│   ├── layouts/Site.astro      ჩარჩო: <head>, ზედა ზოლი, ფუტერი, სკრიპტები
│   ├── components/
│   │   ├── Head.astro          სათაური, აღწერა, og-სურათი, hreflang, JSON-LD
│   │   ├── Header.astro  Footer.astro  Sticky.astro  Sprite.astro (ხატულები)
│   │   ├── Home.astro          მთავარი გვერდი → home/ (Hero, Book, Windows, Reviews, About …)
│   │   ├── pages/              შიდა გვერდები: Buses, Charter, Schedule, Parcels, Faq, Lars …
│   │   ├── route/              ქალაქის გვერდი (bus/batumi-moscow/ …) და უახლოესი გასვლები
│   │   └── PageHero, CtaRow, WaButton, CharterBox, Guides, StopMaps, Photo …  (საერთო ნაწილები)
│   ├── lib/                    TypeScript: მონაცემები და ლოგიკა
│   │   ├── site.ts             დომენი, ტელეფონი, ენები, მენიუ
│   │   ├── i18n.ts             ტექსტები (იკითხება public/js/script.js-დან — ერთი წყარო)
│   │   ├── schedule.ts         განრიგი, ფასი, უახლოესი თარიღები (public/js/schedule-config.js)
│   │   ├── routes.ts           ქალაქების გვერდების ტექსტები (RT, RTR), კითხვები
│   │   ├── home.ts             მთავარი გვერდის ტექსტი Google-ისთვის (HOMESEO)
│   │   ├── reviews.ts          შეფასებები (Google ცხრილი + ადმინი)
│   │   ├── jsonld.ts           სტრუქტურირებული მონაცემები Google-ისთვის
│   │   └── page.ts paths.ts slim.ts files.ts
│   ├── data/
│   │   ├── pages.json          გვერდების სათაური და აღწერა სამ ენაზე
│   │   ├── photos.ts           გალერეების ფოტოები (რომელი, რა რიგით)
│   │   ├── lastmod.json        sitemap-ის თარიღები (რობოტი ანახლებს, ხელით ნუ შეცვლი)
│   │   └── stops-map.txt       Google My Maps ბმული ყველა გაჩერებით
│   └── integrations/sitemap.ts sitemap.xml
├── public/                     ← ფაილები, რომლებიც საიტზე უცვლელად იდება
│   ├── js/script.js            ბრაუზერის პროგრამა + ყველა ტექსტი სამ ენაზე (T, T2, T3)
│   ├── js/schedule-config.js   ★ განრიგი, ფასები, ზოლი, შეფასებები (ადმინ-გვერდიდან)
│   ├── js/fx.js  js/scene.js   ანიმაციები, 3D (Three.js: js/vendor/)
│   ├── css/style.css  fx.css   დიზაინი
│   ├── images/  fonts/         ფოტოები (images/real/ — ავტობუსების ნამდვილი ფოტოები), შრიფტები
│   └── robots.txt  llms.txt  404.html  _routes.json  საძიებოების ფაილები (არ წაშალო)
├── functions/                  Cloudflare: ლარსის ცნობა სერვერზე (api/lars.js, _middleware.js), /review
├── tools/indexnow.mjs          Bing/Yandex-ს შეტყობინება ახალ გვერდებზე
├── astro.config.mjs  package.json  tsconfig.json  wrangler.toml  .node-version
└── .github/workflows/build.yml ღამის ავტომატური განახლება
```

## ყველაზე ხშირი ცვლილებები

| რა გინდა | სად შეცვალო |
|---|---|
| რეისის დღეები, დრო, გადატანა, გაუქმება | საიტზე `/#/admin` → გადმოწერე `schedule-config.js` → ჩაანაცვლე `public/js/`-ში |
| ფასი, ამანათის ფასი კილოზე | `/#/admin` → ფასები |
| ზედა ყვითელი ზოლი („რეისი გადაიდო“) | `/#/admin` → გაფრთხილების ზოლი |
| მგზავრის შეფასება | `/#/admin` → შეფასებები (მხოლოდ რეალური) |
| პირობები (გაუქმება, ბარგი) | `/#/admin` → პირობები და ინფორმაცია |
| საიტის ტექსტი სამ ენაზე | `public/js/script.js`, სექცია 1 (`T`, `T2`, `T3`: `ka`, `ru`, `en`) |
| გვერდის სტრუქტურა | `src/components/…` (მაგ. `pages/Buses.astro`) |
| ფოტოები გალერეებში | `src/data/photos.ts` (ფაილი: `public/images/real/`, შემდეგ `npm run images`) |
| გვერდის სათაური Google-ში | `src/data/pages.json` |
| ქალაქის გვერდის ტექსტი | `src/lib/routes.ts` |
| ფერები, დიზაინი | `public/css/style.css`, `public/css/fx.css` |
| ტელეფონის ნომერი | `src/lib/site.ts` + `public/js/script.js` (მოძებნე `995598808022`) |

`schedule-config.js` თუ შეცდომით ძველ ადგილას (`js/`) აიტვირთა, აწყობა მას თავად გადაიტანს `public/js/`-ში.

## კომპიუტერზე

```
npm install          (პირველად)
npm run dev          → http://localhost:4321 (ცვლილება მაშინვე ჩანს)
npm run build:site   → dist/ (ზუსტად ის, რაც საიტზე აიტვირთება)
npm run preview      → dist/-ის ნახვა
npm run images       → ახალი ფოტოს დამატების შემდეგ: პატარა ასლები ტელეფონისთვის (public/images/r/)
```

Node.js 24 (`.node-version`). Cloudflare-ის ფუნქციებით (ლარსი, /review) სრული შემოწმება:
`npx wrangler pages dev dist` (რეპოზიტორიის მთავარი საქაღალდიდან).

## როგორ განახლდება საიტი

1. ცვლილება → `git pull` → `npm run build:site` → `git add .` → `git commit -m "რა შეიცვალა"` → `git push`.
   (თუ `dist/` არ ააწყე, არაუშავს: რობოტი ერთ წუთში თავად ააწყობს და შეინახავს.)
2. Cloudflare Pages ტვირთავს `dist/`-ს (≈1 წუთი). `npm run build` Cloudflare-ისთვის განზრახ არაფერს აკეთებს.
   dash.cloudflare.com → Workers & Pages → imereti-tour → Deployments.
3. GitHub Actions (`build.yml`) ღამით ორჯერ და ყოველ ცვლილებაზე საიტს თავიდან აწყობს: ქალაქების
   გვერდებიდან გასული თარიღები ქრება, ახალი შეფასებები ჩნდება. თუ რომელიმე გვერდი შეიცვალა,
   რობოტი ინახავს `dist/`-ს და `src/data/lastmod.json`-ს, Cloudflare კი საიტს ანახლებს.
4. საიტის განახლების შემდეგ: `node tools/indexnow.mjs` (Bing, Yandex).

რობოტიც წერს რეპოზიტორიაში — ცვლილებამდე ყოველთვის `git pull`.

## გაითვალისწინე

- ტექსტები ერთ ადგილასაა (`public/js/script.js`): აწყობა მათ HTML-ში წერს (Google-ისთვის), ბრაუზერი კი ენის შეცვლისას იყენებს.
- თითო გვერდზე სრულად ჩანს მხოლოდ თავისი ბლოკი; სხვა ბლოკებიდან რჩება ცარიელი ელემენტები, რომლებსაც js ეძებს (`Section.astro`, `Stub.astro`).
- ლარსის გვერდებზე (`div[data-lw]`) გზის ოფიციალურ ცნობას სერვერი წერს (`functions/_middleware.js`); ტექსტი უნდა ემთხვეოდეს `script.js`-ის `lrHtml()`-ს.
- CSS-ში ზოგი წესი ორჯერ წერია: ბოლო იმარჯვებს, რიგი არ შეცვალო.
- `llms.txt` — მოკლე ცნობარი AI ასისტენტებისთვის: ფასის ან განრიგის შეცვლისას აქაც შეცვალე.
- არ წაშალო: `public/3f4a74ee….txt` (IndexNow), `public/067284e4….txt`, `public/yandex_….html` (დადასტურება).
- სტატისტიკა: Google Analytics `G-ZWRB6V12CS`, Yandex Metrica `114510982` (script.js, სექცია 13);
  Search Console: search.google.com/search-console.

საიტი: **https://www.imeretitour.com** · კოდი: github.com/Khetsu/imereti-tour
