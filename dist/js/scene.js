/* =====================================================================
   იმერეთი ტური · 3D სცენები (Three.js, js/vendor/three.module.min.js)

   1. დამხმარეები: ფერები, ხმაური (მთების ფორმა), გზის მრუდი
   2-3. ცა, არეკვლა, ტექსტურები; ავტობუსის 3D მოდელი (თეთრი, ლურჯი ზოლებით)
   3. მოგზაურობა (მთავარი გვერდი): ზღვა, მთები, გზა, ქალაქები, ვარსკვლავები.
      სქროლისას ავტობუსი მიდის ბათუმიდან მოსკოვამდე, კამერა მას მიჰყვება.
   4. შიდა გვერდების სცენები: ავტობუსი (bus), საათის რგოლები (orbit),
      ყუთები (boxes), ქაღალდის თვითმფრინავები (planes), კრისტალები (gems)
   5. გაშვება: მხოლოდ ხილულ სცენას ხატავს, ტელეფონზე უფრო მსუბუქია

   თუ ბრაუზერს 3D არ შეუძლია, საიტი ჩვეულებრივ მუშაობს (ჩანს ფონის სურათი).
   ===================================================================== */
// Three.js იტვირთება მოგვიანებით (გვერდის გამოჩენის შემდეგ), რომ საიტი სწრაფად გაიხსნას.
let THREE;

const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const MOB = matchMedia("(max-width: 760px)").matches || (navigator.hardwareConcurrency || 8) <= 4;
const DPR = Math.min(devicePixelRatio || 1, MOB ? 1.5 : 1.75);

// ======================================================================
// 1. დამხმარეები
// ======================================================================
const COL = { navy: 0x14213D, navy2: 0x1F3158, navy3: 0x0D1730, cream: 0xF6F1E7, coral: 0xFF6B5B, coral2: 0xE8574A, sea: 0x1A3A66 };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
function hash(x, y) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function ridge(x, y) {
    let s = 0, a = 0.55, f = 1;
    for (let i = 0; i < 5; i++) { s += a * (1 - Math.abs(2 * vnoise(x * f, y * f) - 1)); f *= 2.1; a *= 0.5; }
    return s;
}
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function webgl() {
    try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); }
    catch (e) { return false; }
}
function makeRenderer(canvas, alpha) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: !MOB, alpha, powerPreference: "high-performance" });
    r.setPixelRatio(DPR);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    return r;
}
function glowTexture(inner, outer) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, inner); gr.addColorStop(0.35, inner); gr.addColorStop(1, outer);
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function windowsTexture() {
    const c = document.createElement("canvas"); c.width = 64; c.height = 128;
    const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 64, 128);
    for (let y = 4; y < 128; y += 8) for (let x = 4; x < 64; x += 8) {
        if (Math.random() < 0.45) { g.fillStyle = Math.random() < 0.25 ? "#FF8A6B" : "#FFE7B8"; g.fillRect(x, y, 4, 5); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t;
}

// გზა: მიდის -z მიმართულებით, მარცხნივ-მარჯვნივ იხვევა
const LEN = 640;
const roadX = z => 16 * Math.sin(z * 0.011) + 7 * Math.sin(z * 0.029 + 1.3);
const zAt = t => 10 - t * LEN;
const tAt = z => (10 - z) / LEN;
// მთების სიმაღლე მარშრუტის მიხედვით: ზღვა → დაბლობი → იმერეთი → თბილისი → კავკასიონი → მოსკოვის ვაკე
const AMP = [[0, 5], [0.18, 4], [0.3, 3], [0.42, 12], [0.55, 9], [0.64, 20], [0.74, 46], [0.82, 38], [0.88, 6], [1.1, 2]];
function amp(t) {
    for (let i = 1; i < AMP.length; i++) if (t <= AMP[i][0]) {
        const a = AMP[i - 1], b = AMP[i], k = smooth(0, 1, (t - a[0]) / (b[0] - a[0]));
        return lerp(a[1], b[1], k);
    }
    return 2;
}
function heightAt(x, z) {
    const t = tAt(z), d = Math.abs(x - roadX(z));
    let h = amp(t) * ridge(x * 0.018, z * 0.018) * smooth(5, 20 + amp(t) * 0.25, d);
    // ზღვა მარცხნივ, მოგზაურობის დასაწყისში (ბათუმი, ქობულეთი, ფოთი)
    const sea = smooth(0.36, 0.26, t) * smooth(9, 22, roadX(z) - x);
    h = h * (1 - sea) - sea * 4;
    return h;
}

// ======================================================================
// 2. საერთო: ტექსტურები, ცა, გარემოს არეკვლა, გეომეტრიის შეერთება
// ======================================================================
function canvasTex(w, h, draw, repeat) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOB ? 4 : 8;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
}
function pill(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); }
// უწყვეტი (კიდეებზე შეკრული) ხმაური ტექსტურებისთვის
function grain(g, w, h, n, cells, alpha) {
    const img = g.getImageData(0, 0, w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let v = 0, a = 1, s = 0;
        for (let o = 0; o < n; o++) {
            const c = cells << o, fx = x / w * c, fy = y / h * c, x0 = Math.floor(fx), y0 = Math.floor(fy), u = fx - x0, k = fy - y0;
            const p = (i, j) => hash((i % c) + o * 57, (j % c) + o * 131);
            const su = u * u * (3 - 2 * u), sk = k * k * (3 - 2 * k);
            v += a * lerp(lerp(p(x0, y0), p(x0 + 1, y0), su), lerp(p(x0, y0 + 1), p(x0 + 1, y0 + 1), su), sk); s += a; a *= 0.55;
        }
        const m = (v / s - 0.5) * alpha, i = (y * w + x) * 4;
        d[i] += m; d[i + 1] += m; d[i + 2] += m;
    }
    g.putImageData(img, 0, 0);
}
// რამდენიმე ფიგურა ერთ გეომეტრიად (ერთი დახატვის გამოძახება): [გეომეტრია, ფერი, x,y,z, rx,ry,rz, sx,sy,sz]
function merge(parts) {
    const P = [], N = [], C = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    for (const [geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of parts) {
        const g = geo.index ? geo.toNonIndexed() : geo.clone();
        g.applyMatrix4(m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
        c.set(color);
        const p = g.attributes.position, n = g.attributes.normal;
        for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    out.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
    out.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
    return out;
}
// ცა: გრადიენტი, მზის დისკო შარავანდით, ღრუბლები (ერთხელ დახატული ტექსტურა)
function skyMaterial() {
    const clouds = canvasTex(1024, 256, (g, w, h) => {
        g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 520; i++) {
            const cx = rnd() * w, cy = h * (0.18 + 0.7 * rnd() * rnd()), rx = 14 + rnd() * 70, ry = rx * (0.12 + rnd() * 0.16);
            for (const x of [cx - w, cx, cx + w]) {
                const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
                gr.addColorStop(0, "rgba(255,255,255,.16)"); gr.addColorStop(1, "rgba(255,255,255,0)");
                g.save(); g.translate(x, cy); g.scale(rx, ry); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill(); g.restore();
            }
        }
    });
    clouds.colorSpace = THREE.NoColorSpace; clouds.wrapS = THREE.RepeatWrapping;
    const u = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() },
        sunDir: { value: new THREE.Vector3(0.2, 0.08, -1).normalize() }, sunCol: { value: new THREE.Color("#FFD9A0") }, sunAmt: { value: 1 },
        cloudCol: { value: new THREE.Color("#FFD2BC") }, cloudAmt: { value: 1 }, clouds: { value: clouds }, drift: { value: 0 } };
    return new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
        vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "uniform vec3 top,mid,bot,sunDir,sunCol,cloudCol; uniform float sunAmt,cloudAmt,drift; uniform sampler2D clouds; varying vec3 vP;" +
            "void main(){ vec3 d = normalize(vP); float h = d.y;" +
            "vec3 c = h > 0.0 ? mix(mid, top, pow(smoothstep(0.0, 0.6, h), 0.65)) : mix(mid, bot, smoothstep(0.0, -0.2, h));" +
            "float s = max(dot(d, sunDir), 0.0);" +
            "c += sunCol * sunAmt * (pow(s, 6.0) * 0.28 + pow(s, 60.0) * 0.45 + smoothstep(0.99935, 0.9997, s) * 1.6);" +
            "if (h > 0.0 && h < 0.5) { float k = texture2D(clouds, vec2(atan(d.x, d.z) * 0.318 + drift, 1.0 - h * 2.0)).r;" +
            "c = mix(c, cloudCol + sunCol * pow(s, 8.0) * sunAmt * 0.6, clamp(k * 1.5, 0.0, 0.85) * cloudAmt * smoothstep(0.0, 0.05, h)); }" +
            "gl_FragColor = vec4(c, 1.0); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }"
    });
}
// დღის მონაკვეთები: [p, ზედა ცა, ჰორიზონტი, ქვედა, ღრუბელი, მზე, მზის სიმაღლე, მზის ძალა, ღია სინათლე]
const DAY = [
    [0.00, "#27508F", "#E8976E", "#54475A", "#F2B49C", "#FFC684", 0.11, 2.9, 1.0],
    [0.26, "#33589A", "#FF9468", "#52465E", "#FFAD92", "#FFB470", 0.075, 2.4, 0.9],
    [0.48, "#1E3566", "#C76E7E", "#30344F", "#B7798F", "#FF8A63", 0.015, 1.3, 0.75],
    [0.66, "#0D1B3F", "#41578A", "#1B2542", "#56688F", "#7A8CC0", -0.05, 0.85, 0.7],
    [1.00, "#050B1F", "#243764", "#0E1530", "#33466E", "#5A6CA8", -0.1, 0.75, 0.65]];
function applySky(sky, p) {
    let i = 1; while (i < DAY.length - 1 && p > DAY[i][0]) i++;
    const a = DAY[i - 1], b = DAY[i], k = smooth(a[0], b[0], p), u = sky.uniforms, tmp = applySky.c || (applySky.c = new THREE.Color());
    [u.top, u.mid, u.bot, u.cloudCol, u.sunCol].forEach((v, j) => v.value.set(a[j + 1]).lerp(tmp.set(b[j + 1]), k));
    const el = lerp(a[6], b[6], k);
    u.sunDir.value.set(0.28, el, -1).normalize();
    u.sunAmt.value = smooth(-0.04, 0.06, el);
    return { sun: lerp(a[7], b[7], k), hemi: lerp(a[8], b[8], k), night: smooth(0.42, 0.72, p) };
}
// გარემოს არეკვლა (ავტობუსის საღებავზე და მინებზე): ერთხელ გამოითვლება იმავე ციდან
function envMap(renderer, p) {
    const s = new THREE.Scene(), m = skyMaterial();
    applySky(m, p); m.uniforms.sunAmt.value *= 0.7;
    s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), m));
    const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: p < 0.5 ? 0x3A3A36 : 0x0C1020 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -1.2; s.add(ground);
    const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, 0.02).texture; pm.dispose(); m.dispose();
    return t;
}

// ======================================================================
// 3. ავტობუსი: თეთრი, ლურჯი ზოლებით (როგორც ჩვენი ავტობუსი)
// ======================================================================
const BL = 10, BW = 2.56, BH = 3.35, WR = 0.55, AXLES = [-3.35, 2.15, 3.35];
// გვერდის ნახატი: ფანჯრები ჩარჩოებით, ზოლები, წარწერა, კარი. frontRight: წინა მხარე ნახატის მარჯვნივაა.
function sideTex(frontRight, lights) {
    const W = 2048, H = 384;
    return canvasTex(W, H, g => {
        const X = x => frontRight ? x : W - x;
        g.save(); if (!frontRight) { g.translate(W, 0); g.scale(-1, 1); }
        if (lights) { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); }
        const band = () => { g.beginPath(); g.moveTo(36, 30); g.lineTo(1880, 22); g.bezierCurveTo(1990, 24, 2036, 90, 2040, 220); g.lineTo(1860, 214); g.lineTo(36, 196); g.closePath(); };
        if (!lights) {
            const gl = g.createLinearGradient(0, 22, 0, 215); gl.addColorStop(0, "#5C7BA6"); gl.addColorStop(0.42, "#1B2A45"); gl.addColorStop(0.55, "#0B1220"); gl.addColorStop(1, "#162238");
            g.fillStyle = "#0A0E17"; band(); g.fill();
            g.save(); band(); g.clip(); g.fillStyle = gl; g.fillRect(52, 38, 1990, 168);
            // მინაზე ცის ანარეკლი
            g.fillStyle = "rgba(255,255,255,.07)"; for (let x = 140; x < 1900; x += 420) { g.beginPath(); g.moveTo(x, 38); g.lineTo(x + 90, 38); g.lineTo(x - 20, 206); g.lineTo(x - 110, 206); g.fill(); }
            g.restore();
        }
        for (let i = 0; i < 9; i++) {
            const x = 60 + i * 196;
            if (lights) {
                g.fillStyle = i % 5 === 3 ? "#5E4220" : "#FFCF86"; pill(g, x, 48, 180, 138, 14);
                g.fillStyle = "rgba(40,20,0,.55)"; for (let s = 0; s < 3; s++) pill(g, x + 16 + s * 55, 132 + (s % 2) * 6, 34, 60, 14); // სავარძლების საზურგეები
            } else { g.fillStyle = "#0A0E17"; g.fillRect(x + 184, 24, 10, 186); g.fillStyle = "rgba(210,225,255,.25)"; g.fillRect(x + 4, 74, 176, 3); }
        }
        if (!lights) {
            const stripe = (y, th, c) => { g.strokeStyle = c; g.lineWidth = th; g.lineCap = "butt"; g.beginPath(); g.moveTo(W, y); g.lineTo(760, y); g.bezierCurveTo(470, y, 360, y - 24, 170, y - 150); g.stroke(); };
            stripe(300, 22, "#174A9C"); stripe(330, 14, "#2F74D0"); stripe(354, 9, "#7DB0EC");
            // წინა კარი და საბარგულის ხაზები
            g.strokeStyle = "rgba(60,70,90,.65)"; g.lineWidth = 3;
            g.strokeRect(1836, 228, 118, 156); g.beginPath(); g.moveTo(1895, 228); g.lineTo(1895, 384); g.stroke();
            for (const x of [640, 900, 1160, 1420]) g.strokeRect(x, 368, 252, 40);
        }
        g.restore();
        if (!lights) {
            g.font = "900 62px 'Noto Sans', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#C01F2F";
            g.fillText("IMERETI TOUR", X(1200), 248);
            g.font = "800 26px 'Noto Sans', Arial, sans-serif"; g.fillStyle = "#174A9C"; g.fillText("imeretitour.com", X(640), 250);
        }
    });
}
function rimTex() {
    return canvasTex(128, 128, g => {
        g.fillStyle = "#14161C"; g.fillRect(0, 0, 128, 128);
        const gr = g.createRadialGradient(54, 50, 6, 64, 64, 46); gr.addColorStop(0, "#F4F6FA"); gr.addColorStop(0.6, "#AEB6C4"); gr.addColorStop(1, "#6D7587");
        g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 44, 0, 7); g.fill();
        g.fillStyle = "#2A2F3B"; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.arc(64 + Math.cos(a) * 29, 64 + Math.sin(a) * 29, 7, 0, 7); g.fill(); }
        g.fillStyle = "#D7DCE6"; g.beginPath(); g.arc(64, 64, 14, 0, 7); g.fill(); g.fillStyle = "#59606F"; g.beginPath(); g.arc(64, 64, 6, 0, 7); g.fill();
    });
}
function makeBus() {
    const g = new THREE.Group();
    const L = BL, W = BW, H = BH, bev = 0.12, floor = 0.48, arch = WR + 0.1;
    // გვერდის პროფილი (x: წინა = -L/2): ბორბლების ამოჭრებით, დახრილი საქარე მინითა და მომრგვალებული სახურავით
    const sh = new THREE.Shape();
    sh.moveTo(-L / 2 + 0.28, floor);
    for (const a of [AXLES[0], AXLES[1], AXLES[2]]) {
        const half = Math.sqrt(arch * arch - (WR - floor) * (WR - floor));
        sh.lineTo(a - half, floor); sh.absarc(a, WR, arch, Math.PI + 0.1, -0.1, true);
    }
    sh.lineTo(L / 2 - 0.3, floor); sh.quadraticCurveTo(L / 2, floor, L / 2, floor + 0.35);
    sh.lineTo(L / 2, H - 0.5); sh.quadraticCurveTo(L / 2, H, L / 2 - 0.55, H);
    sh.lineTo(-L / 2 + 1.2, H); sh.quadraticCurveTo(-L / 2 + 0.32, H - 0.02, -L / 2 + 0.16, H - 0.95);
    sh.lineTo(-L / 2, 1.05); sh.quadraticCurveTo(-L / 2, floor, -L / 2 + 0.28, floor);
    const body = new THREE.ExtrudeGeometry(sh, { depth: W - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: 0.08, bevelOffset: -0.08, bevelSegments: 4, curveSegments: 14 });
    body.translate(0, 0, -(W - bev * 2) / 2);
    body.rotateY(-Math.PI / 2); // პროფილის -x → სამყაროს -z (წინ)
    const paint = new THREE.MeshPhysicalMaterial({ color: 0xF3F5F8, roughness: 0.34, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x58678C, emissiveIntensity: 0.16 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x1A2740, roughness: 0.04, metalness: 0.95, envMapIntensity: 1.6 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x15171D, roughness: 0.82 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x2A2F3A, roughness: 0.45, metalness: 0.5 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xDDE3EE, roughness: 0.18, metalness: 1 });
    g.add(new THREE.Mesh(body, paint));
    const sides = [];
    for (const d of [1, -1]) {
        const m = new THREE.MeshStandardMaterial({ map: sideTex(d > 0, false), emissiveMap: sideTex(d > 0, true), emissive: 0xffffff, emissiveIntensity: 0, transparent: true, alphaTest: 0.04, roughness: 0.18, metalness: 0.25 });
        const p = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.36, 1.78), m);
        p.position.set(d * (W / 2 + 0.006), 2.17, 0.06); p.rotation.y = d * Math.PI / 2; g.add(p); sides.push(m);
    }
    const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); return m; };
    // მოხრილი საქარე მინა და უკანა მინა
    const R = 3.4, th = Math.asin((W - 0.2) / 2 / R);
    const ws = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1.62, 20, 1, true, Math.PI - th, th * 2), glass);
    ws.position.set(0, 1.93, -L / 2 + R - 0.07); ws.rotation.x = 0.085; ws.material = glass; g.add(ws);
    box(0.05, 1.55, 0.03, trim, 0, 1.93, -L / 2 - 0.075).rotation.x = 0.085;
    box(W - 0.6, 0.85, 0.05, glass, 0, 2.3, L / 2 + 0.02);
    // მარშრუტის დაფა
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.3), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(512, 84, (c, w, h) => { c.fillStyle = "#05080F"; c.fillRect(0, 0, w, h); c.font = "800 46px 'Noto Sans Georgian','Noto Sans',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#FFB938"; c.fillText("მოსკოვი ⇄ ბათუმი", w / 2, h / 2 + 2); }) }));
    board.position.set(0, 2.98, -L / 2 + 0.2); board.rotation.set(0.42, Math.PI, 0); g.add(board);
    // წინა ბამპერი, ცხაური, უკანა ცხაური, ქვედა ზოლი
    box(W - 0.1, 0.32, 0.16, trim, 0, 0.66, -L / 2 - 0.03);
    box(1.15, 0.24, 0.05, dark, 0, 0.98, -L / 2 - 0.03);
    box(1.0, 0.035, 0.05, chrome, 0, 1.05, -L / 2 - 0.062); box(1.0, 0.035, 0.05, chrome, 0, 0.94, -L / 2 - 0.062);
    box(W - 0.1, 0.32, 0.14, trim, 0, 0.68, L / 2 + 0.02);
    for (let i = 0; i < 4; i++) box(1.5, 0.05, 0.04, dark, 0, 1.15 + i * 0.1, L / 2 + 0.035);
    // სახურავის კონდიციონერი
    const acS = new THREE.Shape(); acS.moveTo(-1.7, 0); acS.lineTo(1.7, 0); acS.quadraticCurveTo(1.6, 0.26, 1.25, 0.28); acS.lineTo(-1.1, 0.28); acS.quadraticCurveTo(-1.6, 0.26, -1.7, 0);
    const ac = new THREE.ExtrudeGeometry(acS, { depth: 1.55, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 2 });
    ac.translate(0, 0, -0.775); ac.rotateY(-Math.PI / 2);
    const acM = new THREE.Mesh(ac, paint); acM.position.set(0, H + 0.02, 0.7); g.add(acM);
    // წინ გადმოკიდებული სარკეები
    for (const x of [-1, 1]) {
        const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(x * 1.1, 2.95, -L / 2 + 0.55), new THREE.Vector3(x * 1.45, 3.0, -L / 2 - 0.2), new THREE.Vector3(x * 1.55, 2.55, -L / 2 - 0.45)]);
        g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.045, 6), trim));
        box(0.16, 0.62, 0.26, trim, x * 1.56, 2.28, -L / 2 - 0.47);
        box(0.12, 0.54, 0.02, chrome, x * 1.56, 2.28, -L / 2 - 0.33);
    }
    // ბორბლები: საბურავი + დისკი; თაღის შიგნით მუქი ნიშა
    const tyre = new THREE.CylinderGeometry(WR, WR, 0.42, 26); tyre.rotateZ(Math.PI / 2);
    const rimG = new THREE.CircleGeometry(WR - 0.06, 26);
    const rimM = new THREE.MeshStandardMaterial({ map: rimTex(), roughness: 0.3, metalness: 0.65, emissive: 0x1A1E28 });
    g.wheels = [];
    for (const z of AXLES) {
        box(W - 0.5, 0.66, 1.35, dark, 0, 0.8, z);
        for (const x of [-1, 1]) {
            const w = new THREE.Group(); w.position.set(x * (W / 2 - 0.19), WR, z);
            w.add(new THREE.Mesh(tyre, dark));
            const rim = new THREE.Mesh(rimG, rimM); rim.position.x = x * 0.214; rim.rotation.y = x * Math.PI / 2; w.add(rim);
            g.add(w); g.wheels.push(w);
        }
    }
    box(W - 0.4, 0.2, L - 1.2, dark, 0, 0.6, 0);
    // ფარები, უკანა შუქები, გაბარიტები
    const hl = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xFFF2D6, emissiveIntensity: 2.6 });
    const tl = new THREE.MeshStandardMaterial({ color: 0xB8101C, emissive: 0xFF2A1F, emissiveIntensity: 1.9 });
    const amber = new THREE.MeshStandardMaterial({ color: 0xFFA53A, emissive: 0xFF9A20, emissiveIntensity: 1.6 });
    const hg = new THREE.SpriteMaterial({ map: glowTexture("rgba(255,240,205,.8)", "rgba(255,240,205,0)"), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
    const tg = new THREE.SpriteMaterial({ map: glowTexture("rgba(255,60,45,.8)", "rgba(255,60,45,0)"), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
    for (const x of [-1, 1]) {
        box(0.46, 0.17, 0.06, hl, x * 0.88, 0.98, -L / 2 - 0.04);
        box(0.12, 0.12, 0.06, amber, x * 1.17, 0.98, -L / 2 - 0.035);
        box(0.2, 0.62, 0.05, tl, x * 1.06, 1.35, L / 2 + 0.035);
        box(0.12, 0.07, 0.06, amber, x * 1.0, H - 0.18, L / 2 + 0.015);
        for (const z of [-2.2, 0.2, 2.9]) box(0.02, 0.06, 0.14, amber, x * (W / 2 + 0.008), 1.18, z);
        const a = new THREE.Sprite(hg); a.scale.set(1.7, 1.7, 1); a.position.set(x * 0.88, 0.98, -L / 2 - 0.22); g.add(a);
        const b = new THREE.Sprite(tg); b.scale.set(1.5, 1.5, 1); b.position.set(x * 1.06, 1.35, L / 2 + 0.2); g.add(b);
    }
    // მიწაზე რბილი ჩრდილი
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.9, L * 1.25), new THREE.MeshBasicMaterial({ map: canvasTex(128, 256, (c, w, h) => { c.filter = "blur(14px)"; c.fillStyle = "rgba(0,0,0,.9)"; pill(c, 34, 34, w - 68, h - 68, 20); }), transparent: true, depthWrite: false, opacity: 0.72, polygonOffset: true, polygonOffsetFactor: -2 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.045; g.add(shadow);
    // ფარების შუქი გზაზე
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 15), new THREE.MeshBasicMaterial({ map: glowTexture("rgba(255,240,210,.5)", "rgba(255,240,210,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.07, -L / 2 - 7); g.add(beam); g.beam = beam; g.shadow = shadow;
    g.night = n => { sides.forEach(m => m.emissiveIntensity = n * 1.1); hg.opacity = 0.12 + n * 0.88; tg.opacity = 0.1 + n * 0.8; hl.emissiveIntensity = 0.7 + n * 2.2; };
    g.night(0.2);
    return g;
}

// ======================================================================
// ქალაქების ნიშან-სიმბოლოები (თითო = ერთი დახატვის გამოძახება)
// ======================================================================
function landmarks() {
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), C = (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s), K = (r, h, s = 12) => new THREE.ConeGeometry(r, h, s), S = r => new THREE.SphereGeometry(r, 14, 10);
    const out = {};
    // ბათუმი: ანბანის კოშკი (ორი სპირალი და ბურთი) და სასტუმრო
    const a = [[C(0.8, 1.2, 26, 8), "#C9CFD8", 0, 13, 0], [S(3.2), "#E9D9A8", 0, 28.5, 0], [C(0.15, 0.15, 5, 6), "#C9CFD8", 0, 33, 0], [B(5, 19, 5), "#8FA6C4", 11, 9.5, -6], [B(5.6, 1.2, 5.6), "#E7E9EE", 11, 19.6, -6]];
    for (let i = 0; i < 46; i++) { const t = i / 45, an = t * Math.PI * 5; for (const o of [0, Math.PI]) a.push([B(0.7, 0.5, 0.7), o ? "#E7B04B" : "#EDEFF3", Math.cos(an + o) * 2.3, 1 + t * 24.5, Math.sin(an + o) * 2.3, 0, -an, 0]); }
    out.batumi = merge(a);
    // ფოთი: შუქურა
    out.poti = merge([[C(3, 3.6, 2, 10), "#6E6A66", 0, 1, 0], [C(1.5, 2.2, 6), "#F1F1EF", 0, 5, 0], [C(1.3, 1.5, 5), "#C4372F", 0, 10.5, 0], [C(1.1, 1.3, 5), "#F1F1EF", 0, 15.5, 0], [C(1.9, 1.9, 0.4), "#2E333C", 0, 18.2, 0], [C(0.9, 0.9, 1.8), "#FFE9A8", 0, 19.3, 0], [K(1.4, 1.6), "#2E333C", 0, 21, 0]]);
    // ქუთაისი: ბაგრატის ტაძარი ბორცვზე
    out.kutaisi = merge([[C(9, 15, 6, 9), "#3E5233", 0, 3, 0], [B(12, 5, 6.4), "#D9C7A3", 0, 8.5, 0], [B(6, 5, 11), "#D2BE98", 0, 8.5, 0],
        [B(12.4, 0.5, 4.6), "#2F7E6E", 0, 11.6, 1.7, 0.55, 0, 0], [B(12.4, 0.5, 4.6), "#2F7E6E", 0, 11.6, -1.7, -0.55, 0, 0],
        [C(2.5, 2.5, 4.6, 12), "#DCCBA8", 0, 13.6, 0], [K(3.1, 3.8), "#2F7E6E", 0, 17.8, 0], [B(0.18, 1.5, 0.18), "#E7C25A", 0, 20.4, 0], [B(0.8, 0.18, 0.18), "#E7C25A", 0, 20.5, 0],
        [B(2, 7, 2), "#D9C7A3", 8, 9.5, 3], [K(1.5, 2.4, 8), "#2F7E6E", 8, 14.2, 3]]);
    // თბილისი: მთაწმინდა ანძით და ნარიყალას კედელი
    const t = [[K(17, 20, 9), "#33432F", 0, 10, 0], [C(0.35, 1.3, 17, 6), "#C5CAD3", 0, 27, 0], [C(1.5, 1.5, 1.2, 8), "#D6DAE2", 0, 29, 0], [C(1, 1, 0.8, 8), "#D6DAE2", 0, 33, 0], [C(0.12, 0.12, 7, 5), "#D8352E", 0, 39, 0],
        [B(16, 3, 1.4), "#A8906B", -12, 6.5, 12, 0, 0.25, 0.12]];
    for (let i = 0; i < 8; i++) t.push([B(1.1, 1.3, 1.5), "#A8906B", -19 + i * 2.1, 7.7 + i * 0.25, 13.7 - i * 0.5]);
    t.push([C(1.6, 1.8, 6, 9), "#B39A74", -3, 9, 10]);
    out.tbilisi = merge(t);
    // ყაზბეგი: თოვლიანი მწვერვალი და გერგეტის სამება წინა ბორცვზე
    out.kazbek = merge([[K(70, 88, 9), "#5E6474", 0, 40, 0], [K(33, 42, 9), "#EEF1F8", 0, 63.4, 0], [K(46, 46, 8), "#4C5364", -48, 20, 14], [K(18, 18, 8), "#E4E9F2", -48, 34.4, 14],
        [K(15, 17, 8), "#34402F", 30, 8, 46], [B(3.6, 3.4, 5), "#CDBB97", 30, 18.2, 46], [C(1.2, 1.2, 2.4, 8), "#CDBB97", 30, 21, 46], [K(1.5, 2, 8), "#6A4A39", 30, 23.2, 46], [B(1.4, 5.5, 1.4), "#CDBB97", 34, 18.6, 47], [K(1.05, 1.6, 4), "#6A4A39", 34, 22.1, 47]]);
    // საგუშაგო ზემო ლარსთან: ფარდული და შენობა
    out.customs = merge([[B(9, 0.5, 6), "#D5D9E2", 0, 4.6, 0], [C(0.18, 0.18, 4.6, 8), "#8C929E", -3.8, 2.3, -2.3], [C(0.18, 0.18, 4.6, 8), "#8C929E", 3.8, 2.3, -2.3], [C(0.18, 0.18, 4.6, 8), "#8C929E", -3.8, 2.3, 2.3], [C(0.18, 0.18, 4.6, 8), "#8C929E", 3.8, 2.3, 2.3],
        [B(9.1, 0.35, 0.2), "#C4372F", 0, 4.25, 3], [B(4, 2.8, 3), "#9AA3B4", -7, 1.4, 0], [B(4.4, 0.3, 3.4), "#4A5163", -7, 2.95, 0], [B(0.9, 0.8, 0.1), "#FFD88A", -7.8, 1.6, 1.52], [B(0.9, 0.8, 0.1), "#FFD88A", -6.2, 1.6, 1.52]]);
    // მოსკოვი: კრემლის კოშკი ვარსკვლავით და წმინდა ვასილის გუმბათები
    const m = [[B(7, 12, 7), "#9C3B30", 0, 6, 0], [B(7.8, 0.8, 7.8), "#EADFC8", 0, 12.4, 0], [B(5.2, 6, 5.2), "#A94435", 0, 15.8, 0], [B(2.4, 2.4, 0.2), "#EFE6CF", 0, 16.4, 2.7], [B(3.8, 3, 3.8), "#B24A39", 0, 20.3, 0], [K(2.9, 9, 8), "#2F6E58", 0, 26.3, 0], [new THREE.OctahedronGeometry(1.15, 0), "#FF3B2F", 0, 31.8, 0],
        [B(30, 5, 1.6), "#8E362D", 17, 2.5, 0]];
    for (let i = 0; i < 14; i++) m.push([B(1, 1.1, 1.8), "#8E362D", 4 + i * 2.1, 5.5, 0]);
    const dome = (x, z, h, r, col) => { m.push([C(r * 0.72, r * 0.8, h, 10), "#B8503C", x, h / 2, z], [S(r), col, x, h + r * 0.75, z, 0, 0, 0, 1, 1.15, 1], [K(r * 0.55, r * 1.2, 10), col, x, h + r * 2.1, z], [C(0.08, 0.08, 1.1, 5), "#E7C25A", x, h + r * 3, z]); };
    dome(-16, -2, 13, 2.2, "#2E9C86"); dome(-21, 1, 9, 1.9, "#C8362D"); dome(-12, 2, 9, 1.8, "#2F63B4"); dome(-18, 4, 7, 1.5, "#E0A32E"); m.push([B(13, 5, 9), "#A54634", -16.5, 2.5, 1]);
    out.moscow = merge(m);
    return out;
}
// ნამდვილი საგზაო აბრა ქალაქის სახელით
function roadSign(top, bottom, ru) {
    const g = new THREE.Group();
    const face = canvasTex(512, 220, (c, w, h) => {
        c.fillStyle = ru ? "#F4F5F7" : "#14509C"; pill(c, 0, 0, w, h, 22);
        c.strokeStyle = ru ? "#111" : "#fff"; c.lineWidth = 7; c.beginPath(); if (c.roundRect) c.roundRect(10, 10, w - 20, h - 20, 16); else c.rect(10, 10, w - 20, h - 20); c.stroke();
        c.fillStyle = ru ? "#111" : "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
        c.font = "800 84px 'Noto Sans Georgian','Noto Sans',sans-serif"; c.fillText(top, w / 2, h * 0.36, w - 50);
        c.font = "700 56px 'Noto Sans',sans-serif"; c.fillText(bottom, w / 2, h * 0.74, w - 50);
    });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.8), new THREE.MeshStandardMaterial({ map: face, emissiveMap: face, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.4, side: THREE.DoubleSide, transparent: true }));
    plate.position.y = 4.9; g.add(plate);
    const pole = new THREE.MeshStandardMaterial({ color: 0x8A909C, roughness: 0.4, metalness: 0.7 });
    for (const x of [-1.5, 1.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.2, 8), pole); p.position.set(x, 2.1, -0.05); g.add(p); }
    return g;
}

// ======================================================================
// 4. მოგზაურობა (მთავარი გვერდი)
// ======================================================================
function journey(canvas) {
    const R = makeRenderer(canvas, false);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(50, 1, 0.5, 1600);
    scene.fog = new THREE.Fog(0x8a6a72, 55, 470);

    const skyM = skyMaterial();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 20), skyM); sky.renderOrder = -1; scene.add(sky);
    const envDay = envMap(R, 0.12), envNight = envMap(R, 0.85);
    scene.environment = envDay;

    const hemi = new THREE.HemisphereLight(0xBFD4FF, 0x3A3428, 1); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xFFC590, 2.6); scene.add(sun); scene.add(sun.target);
    const fill = new THREE.DirectionalLight(0x8FA8E0, 0.5); fill.position.set(-1, 0.8, 1); scene.add(fill);

    // ---------- რელიეფი: ბუნებრივი ფერები და ზედაპირის ფაქტურა ----------
    const W = 380, D = LEN + 260, sx = MOB ? 110 : 180, sz = MOB ? 230 : 380;
    const tg = new THREE.PlaneGeometry(W, D, sx, sz); tg.rotateX(-Math.PI / 2); tg.translate(0, 0, 70 - D / 2);
    const pos = tg.attributes.position, col = new Float32Array(pos.count * 3), uv = tg.attributes.uv;
    const c = new THREE.Color(), cc = n => new THREE.Color(n);
    const cSand = cc("#B7A07A"), cBed = cc("#39505C"), cGrass = cc("#52672F"), cField = cc("#7B7A3C"), cForest = cc("#2E4527"), cRock = cc("#6E675F"), cScree = cc("#8A8278"), cSnow = cc("#F2F5FA"), cDirt = cc("#6D5C45");
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i), h = heightAt(x, z), t = tAt(z);
        pos.setY(i, h);
        uv.setXY(i, x / 14, z / 14);
        const n1 = vnoise(x * 0.07, z * 0.07), n2 = vnoise(x * 0.21 + 9, z * 0.21), d = Math.abs(x - roadX(z));
        if (h < -0.2) c.copy(cSand).lerp(cBed, smooth(-0.2, -2.5, h));
        else {
            c.copy(cGrass).lerp(cField, smooth(0.45, 0.75, n1)).lerp(cForest, smooth(0.5, 0.8, vnoise(x * 0.035 + 40, z * 0.035)));
            c.lerp(cRock, smooth(9, 17, h + (n2 - 0.5) * 8)).lerp(cScree, smooth(0.55, 0.8, n2) * smooth(11, 20, h));
            c.lerp(cSnow, smooth(19, 27, h + (n1 - 0.5) * 12));
            // ლარსისა და მოსკოვის მონაკვეთზე ზამთარია
            c.lerp(cSnow, smooth(0.66, 0.72, t) * smooth(0.35, 0.65, n2 * 0.6 + n1 * 0.4) * 0.85 + smooth(0.84, 0.9, t) * 0.55);
            c.lerp(cDirt, smooth(6.5, 4, d) * 0.7 * (1 - smooth(0.68, 0.74, t)));
        }
        c.offsetHSL(0, 0, (hash(i, 3) - 0.5) * 0.045);
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    tg.setAttribute("color", new THREE.BufferAttribute(col, 3));
    tg.computeVertexNormals();
    const ground = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "rgb(222,222,222)"; g.fillRect(0, 0, w, h); grain(g, w, h, 4, 8, 105); }, true);
    scene.add(new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, map: ground, roughness: 0.96, envMapIntensity: 0.35 })));

    // ---------- ზღვა მოძრავი ტალღებით ----------
    const waves = canvasTex(128, 128, (g, w, h) => {
        const oct = (x, y, c) => { const fx = (x + w) / w * c, fy = (y + h) / h * c, x0 = Math.floor(fx), y0 = Math.floor(fy), u = fx - x0, k = fy - y0, p = (i, j) => hash(i % c + c * 31, j % c + c * 17), su = u * u * (3 - 2 * u), sk = k * k * (3 - 2 * k); return lerp(lerp(p(x0, y0), p(x0 + 1, y0), su), lerp(p(x0, y0 + 1), p(x0 + 1, y0 + 1), su), sk); };
        const hv = (x, y) => (oct(x, y, 6) + oct(x, y, 13) * 0.55 + oct(x, y, 29) * 0.25) * 1.5;
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, dx = hv(x + 1, y) - hv(x - 1, y), dy = hv(x, y + 1) - hv(x, y - 1); img.data[i] = 128 - dx * 190; img.data[i + 1] = 128 - dy * 190; img.data[i + 2] = 255; img.data[i + 3] = 255; }
        g.putImageData(img, 0, 0);
    }, true);
    waves.colorSpace = THREE.NoColorSpace; waves.repeat.set(17, 14);
    const seaM = new THREE.MeshStandardMaterial({ color: 0x1C4560, roughness: 0.12, metalness: 0.75, normalMap: waves, normalScale: new THREE.Vector2(0.38, 0.38), envMapIntensity: 1.3 });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.6, 380), seaM); sea.rotation.x = -Math.PI / 2; sea.position.set(-60, -0.55, -110); scene.add(sea);

    // ---------- გზა: ასფალტი მონიშვნით ----------
    const N = Math.round(LEN * 1.25), rw = 3.6, vp = [], vu = [], ix = [], z0 = 40, z1 = -LEN - 60;
    for (let i = 0; i <= N; i++) {
        const z = lerp(z0, z1, i / N), x = roadX(z), dx = roadX(z - 0.5) - roadX(z + 0.5), len = Math.hypot(dx, 1), nx = 1 / len, nz = dx / len;
        vp.push(x - nx * rw, 0.075, z - nz * rw, x + nx * rw, 0.075, z + nz * rw);
        vu.push(0, (z0 - z) / 24, 1, (z0 - z) / 24);
        if (i) { const a = (i - 1) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const rg = new THREE.BufferGeometry();
    rg.setAttribute("position", new THREE.Float32BufferAttribute(vp, 3)); rg.setAttribute("uv", new THREE.Float32BufferAttribute(vu, 2)); rg.setIndex(ix); rg.computeVertexNormals();
    const asphalt = canvasTex(256, 1024, (g, w, h) => {
        g.fillStyle = "#34363C"; g.fillRect(0, 0, w, h); grain(g, w, h, 3, 32, 70);
        g.fillStyle = "#6B6252"; g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h); // გვერდული
        g.fillStyle = "rgba(12,13,16,.28)"; for (const x of [52, 104, 152, 204]) g.fillRect(x - 11, 0, 22, h); // საბურავების კვალი
        g.fillStyle = "#E8E8E2"; g.fillRect(22, 0, 6, h); g.fillRect(w - 28, 0, 6, h);
        for (let y = 30; y < h; y += 170) g.fillRect(w / 2 - 3, y, 6, 90);
    }, true);
    const road = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.62, metalness: 0.08, side: THREE.DoubleSide, envMapIntensity: 0.5, polygonOffset: true, polygonOffsetFactor: -1 }));
    scene.add(road);

    // ---------- მოაჯირი მთაში და ბოძები ამრეკლავებით ----------
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1), s3 = new THREE.Vector3();
    const railFrom = zAt(0.6), railTo = zAt(0.84), RN = 120, rp = [], ri = [];
    for (const side of [-1, 1]) {
        const base = rp.length / 3;
        for (let i = 0; i <= RN; i++) {
            const z = lerp(railFrom, railTo, i / RN), x = roadX(z) + side * (rw + 0.55);
            rp.push(x, 0.52, z, x, 0.86, z);
            if (i) { const a = base + (i - 1) * 2; ri.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        }
    }
    const rail = new THREE.BufferGeometry(); rail.setAttribute("position", new THREE.Float32BufferAttribute(rp, 3)); rail.setIndex(ri); rail.computeVertexNormals();
    const steel = new THREE.MeshStandardMaterial({ color: 0xB9C0CC, roughness: 0.35, metalness: 0.8, side: THREE.DoubleSide });
    scene.add(new THREE.Mesh(rail, steel));
    const postN = MOB ? 90 : 150, postGap = (z0 - z1) / postN;
    const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 0.85, 0.11), new THREE.MeshStandardMaterial({ color: 0xDDE1E8, roughness: 0.6 }), postN * 2);
    const refl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: 0xFFB04D, toneMapped: false }), postN * 2);
    for (let i = 0; i < postN * 2; i++) {
        const z = z0 - Math.floor(i / 2) * postGap, x = roadX(z) + (i % 2 ? 1 : -1) * (rw + 0.62);
        m4.compose(v.set(x, 0.45, z), q.identity(), s1); posts.setMatrixAt(i, m4);
        m4.compose(v.set(x, 0.9, z), q.identity(), s1); refl.setMatrixAt(i, m4);
    }
    scene.add(posts); scene.add(refl);

    // კამერის წერტილები: [p, მარჯვნივ, ზემოთ, უკან, სად იყურება წინ, სიმაღლე ყურებისას]
    const K = [
        [0.00, -17, 9, 23, 20, 4], [0.08, 9, 4.2, 15, 11, 2.2], [0.2, 16, 5.5, 11, 8, 2.2], [0.33, -11, 7, 19, 18, 2.6],
        [0.46, 13, 5.5, -17, -3, 2.4], [0.6, -15, 9, 24, 26, 4], [0.72, 21, 9, 24, 34, 9], [0.8, 10, 5, 17, 17, 3.4],
        [0.87, 13, 5.5, -20, 0, 2.4], [0.94, -17, 11, 28, 28, 7], [1.0, -26, 24, 40, 40, 10]];
    function camKey(p) {
        let i = 1; while (i < K.length - 1 && p > K[i][0]) i++;
        const a = K[i - 1], b = K[i], k = smooth(a[0], b[0], p), o = [];
        for (let j = 1; j < 6; j++) o.push(lerp(a[j], b[j], k));
        return o;
    }

    // კამერა → ავტობუსი მონაკვეთები მთელ გზაზე: მათ ახლოს ხე არ დაირგვება
    const SIGHT = [];
    for (let i = 0; i <= 240; i++) {
        const p = i / 240, z = zAt(0.015 + p * 0.955), dx = roadX(z - 0.5) - roadX(z + 0.5), len = Math.hypot(dx, 1), fx = dx / len, fz = -1 / len, rx = -fz, rz = fx;
        const o = camKey(p), bx = roadX(z) + rx * 1.55, bz = z + rz * 1.55;
        SIGHT.push([bx + rx * o[0] - fx * o[2], bz + rz * o[0] - fz * o[2], bx, bz]);
    }
    const blocked = (x, z, r) => SIGHT.some(([ax, az, bx, bz]) => {
        const vx = bx - ax, vz = bz - az, k = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1);
        return Math.hypot(x - ax - vx * k, z - az - vz * k) < r;
    });

    // ---------- ხეები: ნაძვები მთაში, ფოთლოვანი დაბლობში ----------
    const pineG = merge([[new THREE.CylinderGeometry(0.14, 0.2, 0.9, 5), "#4A3626", 0, 0.4, 0], [new THREE.ConeGeometry(1.15, 1.9, 8), "#C8C8C8", 0, 1.6, 0], [new THREE.ConeGeometry(0.9, 1.7, 8), "#E4E4E4", 0, 2.5, 0], [new THREE.ConeGeometry(0.6, 1.5, 8), "#FFFFFF", 0, 3.35, 0]]);
    const blob = new THREE.IcosahedronGeometry(1, 1), bp3 = blob.attributes.position;
    for (let i = 0; i < bp3.count; i++) { const k = 0.82 + hash(Math.round(bp3.getX(i) * 40) + 7 * Math.round(bp3.getZ(i) * 40), Math.round(bp3.getY(i) * 40)) * 0.4; bp3.setXYZ(i, bp3.getX(i) * k, bp3.getY(i) * k, bp3.getZ(i) * k); }
    blob.computeVertexNormals();
    const leafG = merge([[new THREE.CylinderGeometry(0.12, 0.18, 1.2, 5), "#4A3626", 0, 0.6, 0], [blob, "#FFFFFF", 0, 1.9, 0, 0, 0, 0, 1.15, 1, 1.15], [blob, "#DDDDDD", 0.6, 1.5, 0.3, 0, 1, 0, 0.7]]);
    const treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, envMapIntensity: 0.3 });
    const treeN = MOB ? 620 : 1300, leafN = MOB ? 260 : 560;
    const grow = (geo, n, ok, hue) => {
        const mesh = new THREE.InstancedMesh(geo, treeMat, n); let k = 0;
        for (let i = 0; i < n * 6 && k < n; i++) {
            const z = lerp(z0, z1, rnd()), side = rnd() < 0.5 ? -1 : 1, d = 6.5 + rnd() * rnd() * 60, x = roadX(z) + side * d, h = heightAt(x, z), t = tAt(z);
            if (h < 0.35 || !ok(t, h) || blocked(x, z, 6.5)) continue;
            const sc = 0.55 + rnd() * 0.75;
            e.set(0, rnd() * 6.28, 0); m4.compose(v.set(x, h - 0.15, z), q.setFromEuler(e), s3.set(sc, sc * (0.8 + rnd() * 0.5), sc)); mesh.setMatrixAt(k, m4);
            hue(c, t); c.offsetHSL((rnd() - 0.5) * 0.05, 0, (rnd() - 0.5) * 0.07);
            const snowy = t > 0.68 && t < 0.88 && rnd() < 0.45; if (snowy) c.lerp(cSnow, 0.45);
            mesh.setColorAt(k++, c);
        }
        mesh.count = k; scene.add(mesh); return mesh;
    };
    const tree = grow(pineG, treeN, (t, h) => h < 17 && t < 0.97 && (h > 2.5 || t > 0.62 || rnd() < 0.25), col2 => col2.set("#2F5232"));
    const leaves = grow(leafG, leafN, (t, h) => h < 6 && t < 0.66, (col2, t) => col2.set(rnd() < 0.2 ? "#9A7A2E" : t < 0.3 ? "#3F6A34" : "#5C7A33"));
    const placed = tree.count, placedL = leaves.count;

    // ---------- ქალაქები ----------
    const winTex = windowsTexture();
    const cityMats = [];
    function city(t, n, spread, maxH, side) {
        const z = zAt(t), mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.9, envMapIntensity: 0.5 });
        const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, n); cityMats.push(mat);
        const walls = ["#B9AD9C", "#8E9AAE", "#C4B49A", "#7C8496", "#A98F82", "#CFCBC2"];
        let k = 0;
        for (let i = 0; i < n * 3 && k < n; i++) {
            const dz = (rnd() - 0.5) * spread, sd = side || (rnd() < 0.5 ? -1 : 1), d = 24 + rnd() * spread * 0.7;
            const x = roadX(z + dz) + sd * d, zz = z + dz, h = heightAt(x, zz);
            if (h < -0.3) continue;
            const w = 2 + rnd() * 3, hh = 2 + Math.pow(rnd(), 2.6) * maxH * Math.min(1, (d - 12) / 30);
            m4.compose(v.set(x, h + hh / 2, zz), q.identity(), s3.set(w, hh, 2 + rnd() * 3)); m.setMatrixAt(k, m4); m.setColorAt(k++, c.set(walls[i % walls.length]));
        }
        m.count = k; scene.add(m); return m;
    }
    city(0.03, 60, 50, 20, 1);
    city(0.32, 26, 30, 8);
    city(0.46, 50, 40, 12);
    city(0.6, 80, 60, 16);
    const moscow = city(1.05, 190, 120, 50);

    // ---------- სიმბოლოები და საგზაო აბრები ----------
    const LM = landmarks(), lmMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: 0x000000, envMapIntensity: 0.5 });
    // [p გაჩერებაზე, გზიდან მარჯვნივ(+)/მარცხნივ(-), რამდენით წინ, მასშტაბი]
    const place = (geo, p, side, ahead, sc = 1, ry = 0) => {
        const z = zAt(0.015 + p * 0.955) - ahead, x = roadX(z) + side;
        const mesh = new THREE.Mesh(geo, lmMat); mesh.position.set(x, Math.max(0, heightAt(x, z)) - 0.6, z); mesh.scale.setScalar(sc); mesh.rotation.y = ry; scene.add(mesh); return mesh;
    };
    place(LM.batumi, 0.08, -20, 34, 0.85);
    place(LM.poti, 0.32, 21, 30, 0.9);
    place(LM.kutaisi, 0.46, -27, 38, 0.9, 0.5);
    place(LM.tbilisi, 0.6, 38, 52, 0.9);
    const kazbek = place(LM.kazbek, 0.76, -38, 215, 1.7);
    place(LM.customs, 0.76, -13, 22, 1, Math.PI / 2);
    const kremlin = place(LM.moscow, 0.93, 34, 46, 0.95, -0.5);

    const STOPS = window.TRIP_STOPS || [0.08, 0.2, 0.32, 0.46, 0.6, 0.76, 0.93];
    const NAMES = [["ბათუმი", "Batumi"], ["ქობულეთი", "Kobuleti"], ["ფოთი", "Poti"], ["ქუთაისი", "Kutaisi"], ["თბილისი", "Tbilisi"], ["ზემო ლარსი", "Zemo Larsi"], ["Москва", "Moscow"]];
    const signs = STOPS.map((p, i) => {
        const z = zAt(0.015 + p * 0.955) - 17, side = camKey(p)[0] > 0 ? -1 : 1, x = roadX(z) + side * (rw + 2.6);
        const s = roadSign(NAMES[i][0], NAMES[i][1], i === 6);
        s.position.set(x, Math.max(0, heightAt(x, z)), z); s.rotation.y = -side * 0.32; scene.add(s); return s;
    });

    // ---------- ვარსკვლავები, მთვარე, თოვლი ----------
    const SN = MOB ? 900 : 1800, sp = new Float32Array(SN * 3);
    for (let i = 0; i < SN; i++) {
        const th = rnd() * Math.PI * 2, ph = Math.acos(rnd() * 0.9), r = 800;
        sp[i * 3] = r * Math.sin(ph) * Math.cos(th); sp[i * 3 + 1] = r * Math.cos(ph); sp[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xFFF6E8, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    scene.add(stars);
    const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,250,235,1)"); gr.addColorStop(0.27, "rgba(255,248,230,1)"); gr.addColorStop(0.31, "rgba(190,205,255,.28)"); gr.addColorStop(1, "rgba(190,205,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), fog: false, depthWrite: false, transparent: true, opacity: 0 }));
    moon.scale.set(80, 80, 1); scene.add(moon);
    const SNOW = MOB ? 420 : 900, fp = new Float32Array(SNOW * 3);
    for (let i = 0; i < SNOW; i++) { fp[i * 3] = (rnd() - 0.5) * 60; fp[i * 3 + 1] = rnd() * 26; fp[i * 3 + 2] = (rnd() - 0.5) * 60; }
    const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(fp, 3));
    const snowU = { time: { value: 0 }, alpha: { value: 0 }, px: { value: DPR } };
    const snow = new THREE.Points(fg, new THREE.ShaderMaterial({
        uniforms: snowU, transparent: true, depthWrite: false,
        vertexShader: "uniform float time; uniform float px; void main(){ vec3 p = position; p.y = mod(p.y - time * 3.2, 26.0); p.x += sin(time * 0.9 + position.z) * 0.9; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = px * clamp(190.0 / -mv.z, 2.5, 10.0); gl_Position = projectionMatrix * mv; }",
        fragmentShader: "uniform float alpha; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, alpha * smoothstep(0.5, 0.15, d)); }"
    }));
    snow.frustumCulled = false; snow.visible = false; scene.add(snow);

    // ---------- ავტობუსი ----------
    const bus = makeBus(); scene.add(bus);
    const head = new THREE.SpotLight(0xFFF0D0, 0, 70, 0.52, 0.6, 1.2); bus.add(head); head.position.set(0, 1.2, -5); bus.add(head.target); head.target.position.set(0, 0, -22);

    let ps = 0, last = performance.now(), wheel = 0, mx = 0, my = 0, w = 0, h = 0, night = -1;
    const camPos = new THREE.Vector3(), look = new THREE.Vector3(), lookS = new THREE.Vector3(), tmp = new THREE.Vector3(), right = new THREE.Vector3();
    let first = true;
    // ხარისხი: 0 სრული, 1 შემსუბუქებული, 2 მსუბუქი (30 კადრი წამში). მხოლოდ ქვემოთ ჩადის.
    let tier = 0, sum = 0, cnt = 0, raf = 0, moved = 0, skip = false, shift = -1, envOff = false;
    window.__quality = 0;
    function lighten() {
        window.__quality = ++tier;
        if (tier === 3) { document.documentElement.classList.add("no3d"); canvas.style.display = "none"; return; }
        R.setPixelRatio(tier === 1 ? Math.min(1, DPR) : 0.6); w = h = 0;
        snowU.px.value = tier === 1 ? 1 : 0.75;
        tree.count = Math.floor(placed * (tier === 1 ? 0.55 : 0.35)); leaves.count = Math.floor(placedL * (tier === 1 ? 0.5 : 0.25));
        posts.visible = refl.visible = false;
        skyM.uniforms.cloudAmt.value = tier === 1 ? 1 : 0;
        if (tier === 2) {
            snow.geometry.setDrawRange(0, SNOW >> 1); seaM.normalMap = null; seaM.needsUpdate = true;
            scene.environment = null; envOff = true; signs.forEach(sg2 => sg2.visible = false);
        }
    }
    addEventListener("pointermove", ev => { mx = ev.clientX / innerWidth - 0.5; my = ev.clientY / innerHeight - 0.5; moved = performance.now(); }, { passive: true });
    function size() {
        const nw = canvas.clientWidth, nh = canvas.clientHeight;
        if (nw === w && nh === h) return;
        w = nw; h = nh; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 64 : 48; cam.updateProjectionMatrix(); shift = -1;
    }
    function frame(now) {
        const target = window.TRIP_P || 0;
        const gap = now - raf; raf = now;
        if (gap > 0 && gap < 400 && tier < 3) {
            sum += gap; cnt++;
            if (cnt === 45) { const avg = sum / cnt; sum = cnt = 0; if (avg > [23, 27, 70][tier]) lighten(); }
        }
        const calm = Math.abs(target - ps) < 0.0006 && now - moved > 1500;
        if (tier === 3 || ((calm || tier === 2) && (skip = !skip))) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        size();
        ps += (target - ps) * (1 - Math.exp(-dt * (RM ? 20 : 3.2)));
        const t = 0.015 + ps * 0.955;
        const z = zAt(t), x = roadX(z), dxz = roadX(z - 0.5) - roadX(z + 0.5);
        const fwd = tmp.set(dxz, 0, -1).normalize(); right.set(-fwd.z, 0, fwd.x);
        bus.position.set(x + right.x * 1.55, 0.085 + (RM ? 0 : Math.sin(now * 0.011) * 0.012), z + right.z * 1.55);
        bus.rotation.y = Math.atan2(-fwd.x, -fwd.z);
        bus.rotation.z = clamp((roadX(z - 4) - 2 * roadX(z) + roadX(z + 4)) * 0.12, -0.032, 0.032);
        const speed = Math.abs(target - ps) * 400 + 0.6;
        wheel -= speed * dt * 3; bus.wheels.forEach(wh => wh.rotation.x = wheel);

        const o = camKey(ps), bp = bus.position;
        camPos.set(bp.x + right.x * o[0] - fwd.x * o[2], bp.y + o[1], bp.z + right.z * o[0] - fwd.z * o[2]);
        camPos.x += mx * 3; camPos.y += -my * 2 + (RM ? 0 : Math.sin(now * 0.0006) * 0.25);
        const gh = heightAt(camPos.x, camPos.z) + 2.5; if (camPos.y < gh) camPos.y = gh;
        const tall = w / h < 0.8, chapter = smooth(0.025, 0.07, ps);
        const ahead = tall ? lerp(o[3], clamp(o[3], -2, 4), chapter) : o[3];
        look.set(bp.x + fwd.x * ahead, bp.y + (tall ? lerp(o[4], 1.9, chapter) : o[4]), bp.z + fwd.z * ahead);
        const want = Math.round(tall ? h * 0.16 * chapter : -w * 0.13 * (1 - chapter));
        if (want !== shift) { shift = want; if (tall) cam.setViewOffset(w, h, 0, want, w, h); else cam.setViewOffset(w, h, want, 0, w, h); }
        if (first) { cam.position.copy(camPos); lookS.copy(look); first = false; }
        cam.position.lerp(camPos, 1 - Math.exp(-dt * 4)); lookS.lerp(look, 1 - Math.exp(-dt * 5)); cam.lookAt(lookS);
        sky.position.copy(cam.position); stars.position.copy(cam.position);

        // დღე-ღამე
        const light = applySky(skyM, ps), n = light.night, u = skyM.uniforms;
        if (!envOff && ((n > 0.5) !== (night > 0.5) || night < 0)) scene.environment = n > 0.5 ? envNight : envDay;
        night = n;
        u.drift.value = RM ? 0 : now * 0.0000035;
        scene.fog.color.copy(u.mid.value).lerp(u.bot.value, 0.35);
        // მზე ცაში ჰორიზონტთანაა; განათება ოდნავ ზემოდან, რომ ფორმები გამოიკვეთოს
        sun.position.set(bp.x + u.sunDir.value.x * 200 + 60 * (1 - n), bp.y + 70, bp.z + u.sunDir.value.z * 90 + 80); sun.target.position.copy(bp);
        sun.intensity = light.sun; sun.color.copy(u.sunCol.value);
        hemi.intensity = light.hemi; hemi.color.copy(u.top.value).lerp(u.mid.value, 0.35).offsetHSL(0, 0, 0.18);
        R.toneMappingExposure = lerp(1.02, 1.18, n);
        stars.material.opacity = smooth(0.45, 0.8, ps);
        moon.position.set(bp.x - 190, 165, bp.z - 520); moon.material.opacity = n * 0.95;
        bus.night(0.12 + n * 0.88);
        head.intensity = n * 80; bus.beam.material.opacity = 0.1 + n * 0.8;
        cityMats.forEach(m => m.emissiveIntensity = 0.12 + n * 0.95);
        signs.forEach(s => s.children[0].material.emissiveIntensity = 0.12 + n * 0.42);
        lmMat.emissive.setRGB(0.05 * n, 0.045 * n, 0.04 * n);
        seaM.color.set("#1C4560").lerp(c.set("#0B1B33"), n);
        if (seaM.normalMap && !RM) waves.offset.set(now * 0.000012, now * 0.000028);
        kazbek.visible = ps > 0.55 && ps < 0.9;
        kremlin.visible = moscow.visible = ps > 0.8;
        const sn = smooth(0.65, 0.72, ps) * (1 - smooth(0.83, 0.9, ps));
        snow.visible = sn > 0.01;
        if (snow.visible) { snowU.alpha.value = sn * 0.9; snowU.time.value = RM ? 0 : now / 1000; snow.position.set(bp.x, Math.max(0, bp.y - 2), bp.z); }
        R.render(scene, cam);
    }
    return { frame, canvas, dispose: () => R.dispose() };
}

// ======================================================================
// 5. შიდა გვერდების სცენები
// ======================================================================
function mini(canvas, kind) {
    const R = makeRenderer(canvas, true);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
    cam.position.set(0, 0, 18);
    scene.add(new THREE.HemisphereLight(0xFFE5D8, COL.navy3, 1.4));
    const key = new THREE.DirectionalLight(0xFFB59A, 2.6); key.position.set(6, 8, 6); scene.add(key);
    const rim = new THREE.DirectionalLight(0x7C93D6, 1.6); rim.position.set(-8, 2, -6); scene.add(rim);
    const root = new THREE.Group(); scene.add(root);
    const items = [];
    const coral = new THREE.MeshStandardMaterial({ color: COL.coral, roughness: 0.35, metalness: 0.2, flatShading: true });
    const cream = new THREE.MeshStandardMaterial({ color: COL.cream, roughness: 0.4, metalness: 0.1, flatShading: true });
    const navy = new THREE.MeshStandardMaterial({ color: 0x2E4478, roughness: 0.3, metalness: 0.5, flatShading: true });
    let tick = () => { };

    if (kind === "bus") {
        // ავტობუსი ტრიალებს მოძრავ გზაზე
        scene.environment = envMap(R, 0.12);
        const bus = makeBus(); bus.scale.setScalar(0.95); root.add(bus); bus.remove(bus.beam); bus.remove(bus.shadow);
        const road = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.3, 64), new THREE.MeshStandardMaterial({ color: 0x0E162C, roughness: 0.7 }));
        road.position.y = -0.18; root.add(road);
        const dashes = new THREE.Group();
        for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 1.3), cream); d.position.set(-1.6, 0.02, -8 + i * 2); dashes.add(d); }
        root.add(dashes);
        const ringM = new THREE.Mesh(new THREE.TorusGeometry(9.1, 0.08, 6, 80), new THREE.MeshBasicMaterial({ color: COL.coral })); ringM.rotation.x = Math.PI / 2; root.add(ringM);
        root.rotation.x = 0.32; cam.position.set(0, 3, 26);
        tick = (t, dt) => {
            root.rotation.y = t * 0.25 + px * 0.6;
            bus.wheels.forEach(w => w.rotation.x -= dt * 6);
            dashes.children.forEach(d => { d.position.z += dt * 6; if (d.position.z > 8) d.position.z -= 18; d.visible = Math.abs(d.position.z) < 8.5; });
            bus.position.y = Math.sin(t * 9) * 0.03;
        };
    } else if (kind === "orbit") {
        // საათი/გრაფიკი: რგოლები სხვადასხვა ღერძზე, ზედ რეისების წერტილები
        const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 1), coral); root.add(core);
        for (let i = 0; i < 4; i++) {
            const g = new THREE.Group(), r = 3 + i * 1.5;
            g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 6, 120), new THREE.MeshBasicMaterial({ color: i % 2 ? COL.cream : COL.coral, transparent: true, opacity: 0.55 })));
            for (let k = 0; k < 2 + i; k++) {
                const a = k / (2 + i) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.22 + (i === 0 ? 0.08 : 0), 12, 8), k % 2 ? cream : coral);
                b.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); g.add(b);
            }
            g.rotation.set(Math.PI / 2 + (i - 1.5) * 0.45, i * 0.6, 0); g.sp = (i % 2 ? -1 : 1) * (0.25 + i * 0.08); root.add(g); items.push(g);
        }
        tick = t => { items.forEach(g => g.rotation.z = t * g.sp); core.rotation.set(t * 0.4, t * 0.6, 0); root.rotation.y = px * 0.5; root.rotation.x = py * 0.3; };
    } else if (kind === "boxes") {
        // ამანათები: ყუთები ცურავს და ტრიალებს
        const boxM = new THREE.MeshStandardMaterial({ color: 0xE7D3AE, roughness: 0.85 });
        for (let i = 0; i < 16; i++) {
            const g = new THREE.Group(), s = 0.8 + rnd() * 1.4;
            g.add(new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.8, s), boxM));
            const tape = new THREE.Mesh(new THREE.BoxGeometry(s * 0.22, s * 0.81, s * 1.01), coral); g.add(tape);
            g.position.set(rnd() * 17 - 5, (rnd() - 0.5) * 12, (rnd() - 0.5) * 8 - 2);
            g.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); g.v = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.8);
            g.sp = 0.4 + rnd() * 0.6; g.y0 = g.position.y; root.add(g); items.push(g);
        }
        tick = (t, dt) => { items.forEach((g, i) => { g.rotation.x += g.v.x * dt; g.rotation.y += g.v.y * dt; g.position.y = g.y0 + Math.sin(t * g.sp + i) * 0.8; }); root.position.x = px * 1.5; root.position.y = -py; };
    } else if (kind === "planes") {
        // პირობები: ქაღალდის თვითმფრინავები მიფრინავს
        const pg = new THREE.BufferGeometry();
        pg.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -1.4, -0.9, 0.05, 0.8, 0, -0.15, 0.6, 0, 0, -1.4, 0, -0.15, 0.6, 0.9, 0.05, 0.8, 0, 0, -1.4, 0, -0.15, 0.6, 0, -0.45, 0.7], 3));
        pg.computeVertexNormals();
        const pm = new THREE.MeshStandardMaterial({ color: COL.cream, side: THREE.DoubleSide, flatShading: true, roughness: 0.6 });
        for (let i = 0; i < 9; i++) {
            const p = new THREE.Mesh(pg, i % 3 ? pm : coral); p.scale.setScalar(0.9 + rnd() * 0.9);
            p.r = 4 + rnd() * 8; p.sp = 0.25 + rnd() * 0.35; p.ph = rnd() * 6; p.h = (rnd() - 0.5) * 6; root.add(p); items.push(p);
        }
        const trail = new THREE.Mesh(new THREE.TorusGeometry(8, 0.03, 4, 160), new THREE.MeshBasicMaterial({ color: COL.cream, transparent: true, opacity: 0.25 }));
        trail.rotation.x = Math.PI / 2.4; root.add(trail);
        tick = t => {
            items.forEach(p => {
                const a = t * p.sp + p.ph, x = Math.cos(a) * p.r, z = Math.sin(a) * p.r * 0.5, y = p.h + Math.sin(a * 2) * 0.8;
                p.position.set(x, y, z); p.lookAt(Math.cos(a + 0.05) * p.r, p.h + Math.sin((a + 0.05) * 2) * 0.8, Math.sin(a + 0.05) * p.r * 0.5); p.rotateY(Math.PI); p.rotateZ(Math.sin(a) * 0.4);
            });
            root.rotation.y = px * 0.4; root.rotation.x = 0.2 + py * 0.2;
        };
    } else {
        // კითხვები: დაბალპოლიგონიანი კრისტალები
        const geos = [new THREE.IcosahedronGeometry(1, 0), new THREE.OctahedronGeometry(1, 0), new THREE.DodecahedronGeometry(1, 0)];
        const mats = [coral, cream, navy];
        for (let i = 0; i < 18; i++) {
            const m = new THREE.Mesh(geos[i % 3], mats[i % 3]); m.scale.setScalar(0.5 + rnd() * 1.3);
            m.position.set((rnd() - 0.5) * 28, (rnd() - 0.5) * 12, (rnd() - 0.5) * 10 - 3); m.sp = (rnd() - 0.5) * 1.4; m.y0 = m.position.y; root.add(m); items.push(m);
        }
        tick = t => { items.forEach((m, i) => { m.rotation.set(t * m.sp, t * m.sp * 0.7, 0); m.position.y = m.y0 + Math.sin(t * 0.8 + i) * 0.6; }); root.rotation.y = px * 0.5; root.rotation.x = py * 0.3; };
    }

    let px = 0, py = 0, w = 0, h = 0, last = performance.now(), t = 0;
    addEventListener("pointermove", e => { px += ((e.clientX / innerWidth - 0.5) - px) * 0.5; py += ((e.clientY / innerHeight - 0.5) - py) * 0.5; }, { passive: true });
    function size() {
        const nw = canvas.clientWidth, nh = canvas.clientHeight;
        if (nw === w && nh === h) return;
        w = nw; h = nh; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
        // ფართო ეკრანზე ობიექტი მარჯვნივაა (ტექსტი მარცხნივ), ტელეფონზე ზემოთ
        const wide = w / h > 1.25;
        root.position.set(wide ? (kind === "bus" ? 8 : 6) * Math.min(1.6, w / h / 1.6) : 0, wide ? 0 : (kind === "bus" ? 3.2 : 2.5), 0);
        root.scale.setScalar(wide ? 1 : 0.72);
        root.userData.base = root.position.clone();
    }
    function frame(now) {
        const dt = Math.min(0.05, (now - last) / 1000); last = now; t += RM ? 0 : dt;
        size();
        const b = root.userData.base;
        tick(t, RM ? 0 : dt);
        if (b && kind !== "boxes") root.position.copy(b);
        else if (b) { root.position.x += b.x; root.position.y += b.y; }
        R.render(scene, cam);
    }
    return { frame, canvas, dispose: () => R.dispose() };
}

// ======================================================================
// 6. გაშვება: მხოლოდ ხილული სცენა იხატება
// ======================================================================
// სუსტი მოწყობილობა ან ნელი ინტერნეტი: 3D-ს გარეშე (ჩანს ფონის სურათი)
const NC = navigator.connection || {};
const LITE = NC.saveData || /(^|-)2g/.test(NC.effectiveType || "") || (navigator.deviceMemory && navigator.deviceMemory < 2);
if (LITE) document.documentElement.classList.add("no3d");
else {
    if (document.readyState !== "complete") await new Promise(r => addEventListener("load", r, { once: true }));
    await new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 1200 }));
    // Three.js (690 KB) იტვირთება მხოლოდ მაშინ, როცა გვერდზე 3D ტილო ჩანს (მთავარ გვერდზე აღარ არის).
    const want = () => [...document.querySelectorAll(".phgl")].some(c => c.offsetParent !== null);
    while (!want()) await new Promise(r => addEventListener("hashchange", () => setTimeout(r, 50), { once: true }));
    // WebGL-ის შემოწმება ძვირია (ტილოს შექმნა, ტელეფონზე ~0,25 წმ): ვამოწმებთ მხოლოდ მაშინ, როცა 3D ტილო მართლა ჩანს
    if (!webgl()) document.documentElement.classList.add("no3d");
    else await run3d();
}
async function run3d() {
    THREE = await import("./vendor/three.module.min.js");
    const live = new Map();
    const seen = new WeakMap();
    const io = new IntersectionObserver(es => es.forEach(e => seen.set(e.target, e.isIntersecting)), { rootMargin: "100px" });
    function make(c) {
        if (live.has(c)) return;
        try {
            const s = c.id === "gl" ? journey(c) : mini(c, c.parentNode.dataset.scene);
            live.set(c, s); io.observe(c);
            requestAnimationFrame(() => c.classList.add("on"));
        } catch (err) { console.warn("3D:", err); }
    }
    function scan() {
        // ღია გვერდის ტილოები (დამალულ გვერდებზე არაფერს ვხატავთ)
        document.querySelectorAll(".phgl").forEach(c => { if (c.offsetParent !== null) make(c); });
    }
    scan();
    addEventListener("hashchange", () => setTimeout(scan, 50));
    function loop(now) {
        if (!document.hidden) live.forEach((s, c) => { if (seen.get(c) && c.offsetParent !== null) s.frame(now); });
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
}
