// Cloudflare-ის საწყისი მისამართი (imereti-tour.pages.dev) Google-ში საიტის ასლად ჩანდა:
// ყველა მოთხოვნა იქიდან 301-ით გადადის მთავარ დომენზე (იგივე გზით).
export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === "imereti-tour.pages.dev") {
    return Response.redirect("https://www.imeretitour.com" + url.pathname + url.search, 301);
  }
  // ბრაუზერს ვეუბნებით, რომ ეს საიტი ყოველთვის დაცული კავშირით (https) გახსნას (1 წელი)
  const res = await context.next();
  const out = new Response(res.body, res);
  out.headers.set("Strict-Transport-Security", "max-age=31536000");
  return out;
}
