/* =====================================================================
   იმერეთი ტური · ანიმაციები, 3D ეფექტები და რეკლამა (js/fx.js)
   იტვირთება script.js-ის შემდეგ და იყენებს მის ცვლადებს (T, L, S, SC, BASE, $, esc).

    1. საერთო: ჩატვირთვის ეკრანი, ფარდა გვერდებს შორის, სქროლის ზოლი
    2. მოგზაურობა (მთავარი ეკრანი): ქალაქების „ფანჯრები“ სქროლისას
    3. მოძრავი ქალაქების ზოლი, „ფანჯრების“ ჰორიზონტალური გალერეა
    4. რიცხვები, 3D დახრა მაუსით, მაგნიტური ღილაკები
    5. გვერდების ანიმაციები: ავტობუსების კარუსელი, განრიგის დაფა,
       ამანათის ყუთი, პირობების ბარათები, კითხვები
    6. რეკლამა (პარტნიორები): მთავარ გვერდზე და შიდა გვერდების ბოლოს
    7. ერთი საერთო ციკლი (requestAnimationFrame), რომელიც ყველაფერს ამოძრავებს

   3D სცენები (ავტობუსი, მთები, გზა) ცალკე ფაილშია: js/scene.js
   ===================================================================== */
(function () {
    "use strict";
    var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
    var html = document.documentElement;
    html.classList.add("fx");
    if (RM) html.classList.add("rm");
    var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var VH = innerHeight, VW = innerWidth;

    // ==================================================================
    // 1. ჩატვირთვის ეკრანი და ფარდა
    // პირველ შესვლაზე ჩანს ლოგო და მოძრავი ავტობუსი, შემდეგ გვერდებზე მხოლოდ ფარდა იხსნება.
    // ==================================================================
    var pre = $("pre"), seen = false;
    try { seen = sessionStorage.getItem("it-seen"); } catch (e) { }
    function open() {
        if (!pre || pre.classList.contains("out")) return;
        pre.classList.add("out");
        html.classList.add("ready");
        try { sessionStorage.setItem("it-seen", "1"); } catch (e) { }
        setTimeout(function () { pre.hidden = true; }, 1000);
    }
    if (seen || RM) { if (pre) pre.classList.add("fast"); requestAnimationFrame(open); setTimeout(open, 150); }
    else {
        addEventListener("load", function () { setTimeout(open, 300); });
        setTimeout(open, 1200); // ჩამტვირთავი არასოდეს ჩანს 1,2 წამზე მეტხანს
    }
    // შიდა ბმულზე დაჭერისას ფარდა იხურება და მერე იხსნება ახალი გვერდი.
    var curtain = $("curtain");
    document.addEventListener("click", function (e) {
        var a = e.target.closest && e.target.closest("a[href]");
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || RM) return;
        if ((a.target && a.target != "_self") || a.hasAttribute("download")) return;
        var u = new URL(a.href, location.href);
        if (u.origin != location.origin || u.pathname == location.pathname || u.protocol.indexOf("http") != 0) return;
        e.preventDefault();
        curtain.classList.add("go");
        setTimeout(function () { location.href = a.href; }, 320);
    });
    addEventListener("pageshow", function (e) {
        curtain.classList.remove("go");
        if (e.persisted && pre) pre.hidden = true;
    });

    // ==================================================================
    // 2. პირველი ეკრანი: მარშრუტის ხაზი ფოტოს ქვემოთ
    // ქალაქები თანაბრად დგას ხაზზე (ბათუმი ... თბილისი, ლარსი, მოსკოვი).
    // ავტობუსი და ხაზის შევსება მოძრაობს მხოლოდ CSS-ით (css/fx.css, „მარშრუტი“), ამიტომ პროცესორს თითქმის არ ტვირთავს.
    // ==================================================================
    var rline = $("rline");
    function chapRender() {
        if (!rline) return;
        var k = T[L], names = S.map(function (s) { return s[1][L]; }).concat([k.jL, k.cMo]);
        all(".rst", rline).forEach(function (d) { d.remove(); });
        names.forEach(function (n, i) {
            var d = document.createElement("span");
            d.className = "rst" + (i == 0 || i == names.length - 1 ? " end" : "") + (i == names.length - 2 ? " lars" : "");
            d.style.left = (i / (names.length - 1)) * 100 + "%";
            d.style.setProperty("--i", i);
            d.innerHTML = "<i></i><b>" + esc(n) + "</b>";
            rline.appendChild(d);
        });
    }
    function tripTick() { }

    // ==================================================================
    // 3. ქალაქების ზოლი და „ფანჯრები“ (ჰორიზონტალური სქროლი)
    // ==================================================================
    var marq = $("marq"), lastY = scrollY, vel = 0, marqOn = true, marqA = null, marqSk = 0;
    // მოძრაობას ბრაუზერის ანიმაცია (Web Animations) აკეთებს ვიდეობარათზე; JS მხოლოდ სქროლისას ცვლის
    // სიჩქარეს და დახრას (სექცია 7). ეკრანს გარეთ ზოლი ჩერდება, რომ ტელეფონს ტყუილად არ ტვირთავდეს.
    function marqStart() {
        if (marqA) { marqA.cancel(); marqA = null; }
        if (!marq || RM || !marq.animate || !marq.firstChild || $("p-home").hidden) return;
        var w = marq.firstChild.offsetWidth / 2; // ერთი ჩამონათვალის სიგანე (ტექსტი ორჯერაა, ამიტომ წრე უწყვეტია)
        if (!w) return;
        marqA = marq.animate([{ transform: "translate3d(0,0,0)" }, { transform: "translate3d(" + -w + "px,0,0)" }], { duration: w / 40 * 1000, iterations: Infinity });
        if (!marqOn) marqA.pause();
    }
    if (marq && "IntersectionObserver" in window) new IntersectionObserver(function (e) {
        marqOn = e[e.length - 1].isIntersecting;
        if (marqA) { if (marqOn) marqA.play(); else marqA.pause(); }
    }, { rootMargin: "60px 0px" }).observe(marq);
    // სიგანე იცვლება შრიფტის ჩატვირთვისას და ენის შეცვლისას: ანიმაცია თავიდან ითვლება
    if (marq && "ResizeObserver" in window) new ResizeObserver(function () { marqStart(); }).observe(marq);
    function marqRender() {
        if (!marq) return;
        var k = T[L], n = S.map(function (s) { return s[1][L]; }).concat([k.jL, k.cMo]);
        var one = n.map(function (c) { return "<span>" + esc(c) + "</span><i>✦</i>"; }).join("");
        marq.innerHTML = "<div>" + one + one + "</div><div>" + one + one + "</div>";
        marqStart();
    }
    var hs = $("hs"), hstr = $("hstr"), hsExtra = 0;
    function hsSize() {
        if (!hs || RM) return;
        // ტელეფონზე: ფოტოები თითით გადაიფურცლება (გრძელი გადახვევის ნაცვლად)
        var sw = VW < 760;
        hs.classList.toggle("hs-swipe", sw);
        if (sw) { hs.style.height = ""; hstr.style.transform = ""; return; }
        hstr.style.transform = "";
        hsExtra = Math.max(0, hstr.scrollWidth - VW);
        hs.style.height = (VH + hsExtra * 1.1) + "px";
    }
    function hsTick() {
        if (!hs || RM || $("p-home").hidden || VW < 760) return;
        var r = hs.getBoundingClientRect();
        if (r.bottom < 0 || r.top > VH) return;
        var p = clamp(-r.top / (hs.offsetHeight - VH || 1), 0, 1);
        hstr.style.transform = "translate3d(" + (-p * hsExtra).toFixed(1) + "px,0,0)";
        all(".win", hstr).forEach(function (w) {
            var b = w.getBoundingClientRect(), c = clamp((b.left + b.width / 2 - VW / 2) / VW, -1.2, 1.2);
            w.style.transform = "perspective(1200px) rotateY(" + (c * -28).toFixed(2) + "deg) translateZ(" + (-Math.abs(c) * 120).toFixed(1) + "px)";
            w.firstChild.firstChild.style.transform = "translate3d(" + (c * -14).toFixed(2) + "%,0,0) scale(1.3)";
            w.style.opacity = (1 - Math.min(0.55, Math.abs(c) * 0.5)).toFixed(3);
        });
    }

    // ==================================================================
    // 4. რიცხვები, 3D დახრა და მაგნიტური ღილაკები
    // ==================================================================
    var counted = false;
    function statsRender() {
        var st = $("stats");
        if (!st) return;
        var k = T[L], v = [[S.length, k.st_s], [SC.days.ge.length + SC.days.ru.length, k.st_w], [2, k.st_d], [30, k.st_l]];
        st.innerHTML = v.map(function (x) {
            // ნამდვილი რიცხვი თავიდანვე წერია (საძიებოები/AI ხედავენ 5-ს და არა 0-ს); ანიმაცია ხილვისას 0-დან იწყება
            return '<div><b data-count="' + x[0] + '">' + x[0] + "</b><span>" + esc(x[1]) + "</span></div>";
        }).join("");
    }
    function countUp() {
        if (counted) return;
        counted = true;
        all("[data-count]").forEach(function (b) {
            var to = +b.dataset.count, t0 = performance.now();
            (function f(t) {
                var q = clamp((t - t0) / 1400, 0, 1);
                b.textContent = Math.round(to * (1 - Math.pow(1 - q, 3)));
                if (q < 1) requestAnimationFrame(f);
            })(t0);
        });
    }
    if (FINE && !RM) {
        document.addEventListener("pointermove", function (e) {
            var t = e.target.closest && e.target.closest("[data-tilt]");
            if (tiltEl && tiltEl != t) { tiltEl.style.setProperty("--rx", "0deg"); tiltEl.style.setProperty("--ry", "0deg"); }
            tiltEl = t;
            if (t) {
                var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
                var m = t.classList.contains("ticket") || t.classList.contains("contact") ? 4 : 9;
                t.style.setProperty("--rx", (-y * m).toFixed(2) + "deg");
                t.style.setProperty("--ry", (x * m).toFixed(2) + "deg");
                t.style.setProperty("--gx", (x + 0.5) * 100 + "%");
                t.style.setProperty("--gy", (y + 0.5) * 100 + "%");
            }
            var b = e.target.closest && e.target.closest(".mag");
            if (magEl && magEl != b) { magEl.style.translate = ""; }
            magEl = b;
            if (b) {
                var q = b.getBoundingClientRect();
                b.style.translate = ((e.clientX - q.left - q.width / 2) * 0.25).toFixed(1) + "px " + ((e.clientY - q.top - q.height / 2) * 0.35).toFixed(1) + "px";
            }
        }, { passive: true });
    }
    var tiltEl = null, magEl = null;

    // ==================================================================
    // 5. გვერდების ანიმაციები
    // ==================================================================
    // 5.1 გამოჩენა სქროლისას: სხვადასხვა გვერდზე სხვადასხვა მოძრაობა (data-rv)
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (a) {
        a.forEach(function (x) {
            if (!x.isIntersecting) return;
            x.target.classList.add("in");
            if (x.target.id == "stats") countUp();
            io.unobserve(x.target);
        });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }) : null;
    function mark(sel, kind, step) {
        all(sel).forEach(function (e, i) {
            if (e.dataset.rv) return;
            e.dataset.rv = kind;
            e.style.setProperty("--d", (i * (step || 0.08)).toFixed(2) + "s");
            if (io && !RM) io.observe(e); else e.classList.add("in");
        });
    }
    function marks() {
        mark(".how li", "left", 0.1);
        mark(".am > div", "flip", 0.07);
        mark(".feat > div", "rise", 0.09);
        mark(".f3d details", "fold", 0.06);
        mark(".board .box", "zoom", 0.12);
        mark(".stack p", "card", 0.05);
        mark(".adl .ad", "rise", 0.1);
        mark("#rvl blockquote", "flip", 0.1);
        mark("#pl .dl li", "left", 0.05);
        if (io && !RM) { var st = $("stats"); if (st) io.observe(st); } else countUp();
    }
    // 5.2 სათაურები სიტყვა-სიტყვით ამოდის
    function words() {
        all(".phd h1").forEach(function (h) {
            var t = h.textContent;
            h.innerHTML = t.split(/(\s+)/).map(function (w, i) {
                return /^\s+$/.test(w) ? w : '<span class="wd"><span style="--d:' + (i * 0.05).toFixed(2) + 's">' + esc(w) + "</span></span>";
            }).join("");
        });
    }
    // 5.3 განრიგი: აეროპორტის დაფის მსგავსად ასოები ტრიალებს
    function flaps() {
        all(".board .dl li").forEach(function (li, n) {
            if (li.querySelector(".fl")) return;
            var i = 0; // სიტყვები არ წყდება შუაზე (ტელეფონზე თარიღი/საათი ერთად რჩება)
            var tiles = function (t) {
                return t.split(" ").map(function (w) {
                    return '<span class="flw">' + Array.from(w).map(function (c) {
                        return '<span class="fl" style="--d:' + (n * 0.12 + (i++) * 0.022).toFixed(3) + 's">' + esc(c) + "</span>";
                    }).join("") + "</span>";
                }).join(" ");
            };
            /* მხოლოდ ტექსტი იცვლება, <br> და <small> (თბილისის დრო) ცალკე ხაზზე რჩება */
            (function walk(node) {
                Array.prototype.slice.call(node.childNodes).forEach(function (c) {
                    if (c.nodeType != 3) { walk(c); return; }
                    var box = document.createElement("span");
                    box.innerHTML = tiles(c.textContent);
                    while (box.firstChild) node.insertBefore(box.firstChild, c);
                    node.removeChild(c);
                });
            })(li);
        });
    }
    // 5.4 ავტობუსების 3D კარუსელი: ტრიალებს თავისით, სქროლით და თითით/მაუსით
    var ring = $("ring"), ringw = $("ringw"), rA = 0, rV = 0, rDrag = false, rX = 0, rR = 300;
    function ringSize() {
        if (!ring || !all("figure", ring).length) return;
        var f = all("figure", ring), n = f.length, w = f[0].offsetWidth;
        rR = Math.round(w / 2 / Math.tan(Math.PI / n) + 24);
        f.forEach(function (e, i) { e.style.transform = "rotateY(" + (i * 360 / n) + "deg) translateZ(" + rR + "px)"; });
    }
    if (ringw) {
        ringw.addEventListener("pointerdown", function (e) { rDrag = true; rX = e.clientX; rV = 0; ringw.classList.add("drag"); });
        addEventListener("pointermove", function (e) {
            if (!rDrag) return;
            var d = e.clientX - rX;
            rX = e.clientX;
            rA += d * 0.35;
            rV = d * 0.35;
        }, { passive: true });
        addEventListener("pointerup", function () { rDrag = false; ringw.classList.remove("drag"); });
        addEventListener("pointercancel", function () { rDrag = false; ringw.classList.remove("drag"); });
    }
    function ringTick(dt) {
        if (!ring || $("p-buses").hidden) return;
        var r = ringw.getBoundingClientRect();
        if (r.bottom < 0 || r.top > VH) return;
        if (!rDrag) { rV *= 0.94; rA += rV + (RM ? 0 : dt * 9); }
        var a = rA + (RM ? 0 : scrollY * 0.12);
        ring.style.transform = "translateZ(" + -rR + "px) rotateY(" + a.toFixed(2) + "deg)";
        all("figure", ring).forEach(function (e, i) {
            var c = Math.cos((a + i * 60) * Math.PI / 180);
            e.style.filter = "brightness(" + (0.45 + 0.55 * (c + 1) / 2).toFixed(3) + ")";
        });
    }
    // 5.5 განრიგის მარშრუტი: ხაზი იხატება სქროლით, გაჩერებები ინთება
    function rboxTick() {
        var b = $("rbox");
        if (!b || $("p-schedule").hidden) return;
        var r = b.getBoundingClientRect(), p = clamp((VH * 0.8 - r.top) / (r.height * 0.9), 0, 1);
        b.style.setProperty("--p", p.toFixed(3));
        var li = all("li", b);
        li.forEach(function (e, i) { e.classList.toggle("lit", i / li.length < p); });
    }
    // 5.6 ამანათის ყუთი: ტრიალებს და იხსნება სქროლით
    function unboxTick() {
        var b = $("unbox");
        if (!b || $("p-parcels").hidden) return;
        var r = b.getBoundingClientRect(), p = clamp((VH - r.top) / (VH + r.height), 0, 1);
        b.style.setProperty("--cp", RM ? 0.6 : p.toFixed(4));
        b.style.setProperty("--open", clamp((p - 0.35) / 0.3, 0, 1).toFixed(3));
    }
    // 5.7 პირობები: ბარათები ერთმანეთზე ეწყობა და წინა პატარავდება
    function stackTick() {
        var s = $("inf");
        if (!s || $("p-info").hidden) return;
        var p = all("p", s);
        p.forEach(function (e, i) {
            e.style.setProperty("--i", i);
            var n = p[i + 1];
            if (!n) { e.style.transform = ""; return; }
            var a = e.getBoundingClientRect(), b = n.getBoundingClientRect(), o = clamp((a.bottom - b.top) / a.height, 0, 1);
            e.style.transform = "scale(" + (1 - o * 0.06).toFixed(4) + ")";
            e.style.filter = "brightness(" + (1 - o * 0.12).toFixed(3) + ")";
        });
    }
    // 5.8 ბილეთი „იბეჭდება“: სქროლისას იხრება და სწორდება
    function ticketTick() {
        var t = $("f");
        if (!t || $("p-home").hidden || RM) return;
        var r = t.getBoundingClientRect(), p = clamp((VH - r.top) / (VH * 0.7), 0, 1);
        t.style.setProperty("--tp", ((1 - p) * 18).toFixed(2) + "deg");
    }

    // ==================================================================
    // 6. რეკლამა (პარტნიორები)
    // რეკლამებს ამატებ ადმინ-გვერდიდან (#/admin), ინახება js/schedule-config.js-ში (ads).
    // ==================================================================
    function src(p) { return /^(https?:|data:|\/)/.test(p) ? p : BASE + p; }
    function link(u) {
        if (!u) return "";
        if (/^\+?[\d\s()-]{7,}$/.test(u)) return "tel:" + u.replace(/[^\d+]/g, "");
        return /^(https?:|mailto:|tel:)/.test(u) ? u : "https://" + u;
    }
    function adCard(a, cls) {
        var k = T[L], h = link(a.u), tag = h ? "a" : "div";
        return "<" + tag + ' class="ad ' + (cls || "") + '" data-tilt' + (h ? ' href="' + esc(h) + '" target="_blank" rel="sponsored noopener"' : "") + ">" +
            '<span class="ad-img">' + (a.img ? '<img src="' + esc(src(a.img)) + '" alt="" loading="lazy">' : '<i class="ad-ph">' + esc((a.t || "?").charAt(0)) + "</i>") + "</span>" +
            '<span class="ad-tag">' + k.adl + "</span>" +
            '<span class="ad-b"><b>' + esc(a.t) + "</b>" + (a.x ? "<small>" + esc(a.x) + "</small>" : "") + (h ? "<em>" + k.adv + " →</em>" : "") + "</span></" + tag + ">";
    }
    function adFree(cls) {
        var k = T[L], wa = "https://wa.me/995598808022?text=" + encodeURIComponent(k.adm);
        return '<a class="ad free ' + (cls || "") + '" data-tilt href="' + wa + '" target="_blank" rel="noopener"><span class="ad-plus">+</span><span class="ad-b"><b>' + k.adf + "</b><small>" + k.adft + '</small></span><em class="btn coral">' + k.adb + "</em></a>";
    }
    function adGhost(i) {
        var k = T[L], wa = "https://wa.me/995598808022?text=" + encodeURIComponent(k.adm);
        return '<a class="ad ghost" data-tilt href="' + wa + '" target="_blank" rel="noopener"><span class="ad-img"><i>' + k.ads2 + " #" + i + '</i></span><span class="ad-tag">' + k.adl + '</span><span class="ad-b"><b>' + k.ads2 + "</b><small>" + k.adft + "</small><em>" + k.adb + " →</em></span></a>";
    }
    function adsRender() {
        var ads = (SC.ads || []).filter(function (a) { return a && a.t; }), l = $("adl"), bar = $("adbar");
        if (l) {
            l.className = "adl";
            var n = ads.length, gh = '';
            // ცარიელ ადგილებს ავსებს: „აქ შეიძლება იყოს თქვენი რეკლამა“ + სარეკლამო ადგილები
            if (n < 2) for (var g = n; g < 2; g++) gh += adGhost(g + 2);
            l.innerHTML = ads.map(function (a) { return adCard(a); }).join('') + (n % 3 || !n ? adFree() : '') + gh;
            // მთავარზე რეკლამის ბლოკი ჩანს მხოლოდ მაშინ, როცა ნამდვილი რეკლამა მაინც ერთია
            if ($("ads")) $("ads").hidden = !n;
        }
        if (bar) {
            var a = ads.length ? ads[Math.floor(Math.random() * ads.length)] : null;
            bar.innerHTML = a ? adCard(a, "wide") : adFree("wide");
        }
        adbarVis();
    }
    function adbarVis() {
        var bar = $("adbar");
        // ქვედა სარეკლამო ზოლი ჩანს მხოლოდ მაშინ, როცა ნამდვილი რეკლამა მაინც ერთია
        if (bar) bar.hidden = !$("p-home").hidden || !$("p-admin").hidden || !(SC.ads || []).some(function (a) { return a && a.t; });
    }

    // ==================================================================
    // 7. საერთო ციკლი და ხატვა
    // render() script.js-შია. აქ ვამატებთ ჩვენს ნაწილს, რომ ენის შეცვლისას ყველაფერი განახლდეს.
    // ==================================================================
    function fxRender() {
        var hd = $("hd");
        if (hd) html.style.setProperty("--hdh", hd.offsetHeight + "px");
        chapRender();
        marqRender();
        statsRender();
        adsRender();
        words();
        flaps();
        marks();
        hsSize();
        ringSize();
    }
    var baseRender = window.render;
    window.render = function () {
        baseRender.apply(this, arguments);
        fxRender();
    };
    fxRender();
    addEventListener("hashchange", function () { setTimeout(function () { adbarVis(); hsSize(); ringSize(); }, 30); });
    addEventListener("resize", function () {
        if (Math.abs(innerWidth - VW) < 2 && Math.abs(innerHeight - VH) < 120) return; // ტელეფონზე მისამართის ზოლი
        VH = innerHeight;
        VW = innerWidth;
        hsSize();
        ringSize();
    });
    addEventListener("load", function () { hsSize(); ringSize(); });

    var prog = $("prog").firstChild, t0 = performance.now();
    // სქროლზე დამოკიდებული ეფექტები ითვლება მხოლოდ მაშინ, როცა გვერდი გადაიხვია (და ყოველ ~20 კადრში ერთხელ, თუ შიგთავსი შეიცვალა):
    // ასე ტელეფონი ყოველ კადრში აღარ ზომავს მთელ გვერდს (ნაკლები დატვირთვა, ბატარეა)
    var tickY = -1, tickN = 0;
    function loop(t) {
        var dt = Math.min(0.05, (t - t0) / 1000);
        t0 = t;
        var y = scrollY, d = y - lastY;
        lastY = y;
        vel += (d - vel) * 0.12;
        if (y !== tickY || ++tickN >= 20) {
            tickY = y;
            tickN = 0;
            var max = document.documentElement.scrollHeight - VH;
            prog.style.transform = "scaleX(" + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ")";
            tripTick();
            hsTick();
            ticketTick();
            rboxTick();
            unboxTick();
            stackTick();
        }
        ringTick(dt);
        if (marqA && marqOn) {
            // სქროლისას ზოლი აჩქარდება და დაიხრება (როგორც ადრე: 40 + |სიჩქარე|×18 პიქსელი წამში)
            var sk = clamp(vel * -0.25, -8, 8), rt = Math.abs(vel) < 0.05 ? 1 : 1 + Math.abs(vel) * 0.45;
            if (Math.abs(sk) < 0.04) sk = 0;
            if (Math.abs(sk - marqSk) > 0.04 || (sk === 0 && marqSk !== 0)) {
                marqSk = sk;
                for (var c = marq.firstChild; c; c = c.nextSibling) c.style.transform = sk ? "skewX(" + sk.toFixed(2) + "deg)" : "";
            }
            if (rt !== marqA.playbackRate && (rt === 1 || Math.abs(rt - marqA.playbackRate) > 0.03)) marqA.playbackRate = rt;
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    // ==================================================================
    // 8. ეკრანს გარეთ მყოფი უსასრულო CSS ანიმაციები ჩერდება (.fx-off, css/fx.css-ის ბოლოს)
    // ტელეფონი უხილავ მოძრაობას აღარ ხატავს: ნაკლებად თბება და ბატარეას ზოგავს.
    // ეკრანზე დაბრუნებისას ანიმაცია იქიდან გრძელდება, სადაც გაჩერდა.
    // ==================================================================
    (function () {
        if (RM || !("IntersectionObserver" in window) || !document.getAnimations || typeof WeakSet != "function") return;
        var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) { e.target.classList.toggle("fx-off", !e.isIntersecting); });
        }, { rootMargin: "120px 0px" });
        var seen = new WeakSet();
        function scan() {
            document.getAnimations().forEach(function (a) {
                var ef = a.effect, t = ef && ef.target;
                if (!t || seen.has(t) || !ef.getTiming || ef.getTiming().iterations !== Infinity) return;
                if (t === html || t === document.body || t.closest(".curtain, .pre")) return;
                seen.add(t);
                io.observe(t);
            });
        }
        // შემოწმება ხდება მოცლილ დროს (requestIdleCallback), გვერდის გახსნას რომ არ აყოვნებდეს
        var pend = false;
        function later() {
            if (pend) return;
            pend = true;
            var go = function () { pend = false; scan(); };
            if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 300);
        }
        var r2 = window.render;
        window.render = function () { r2.apply(this, arguments); later(); };
        if (document.readyState == "complete") later(); else addEventListener("load", later);
        setInterval(later, 5000); // გვიან დამატებული ბლოკები (შეფასებები, რეკლამა)
    })();
})();
