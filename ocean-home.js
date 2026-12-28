/* ===========================================
   OCEAN DIVE BACKGROUND (home page only)
   Builds the three ocean zones behind the page and puts real species in them.
   The scroll tracker animals live in script.js.

   1. ZONES      where each zone starts
   2. DRAWINGS   the SVG art for each species
   3. CREATURES  who lives where  <-- the fun part to edit
   4. BUILD      puts it all on the page
   =========================================== */
{
  /* ===== 1. ZONES =====
     Each zone starts at the top of a section on the page.
     To move a zone, change the selector in "startsAt". Colors are in style.css. */
  const ZONES = [
    { id: "sunlight", name: "Sunlight zone", depth: "0–200 m",      startsAt: null },
    { id: "twilight", name: "Twilight zone", depth: "200–1,000 m",  startsAt: ".feature.reverse" },
    { id: "midnight", name: "Midnight zone", depth: "1,000–4,000 m", startsAt: "#wip" },
  ];

  /* ===== 2. DRAWINGS =====
     Every animal faces left. */

  // Draws a shape that gets thinner along a curve (octopus arms, eel tails)
  const taper = (p, startWidth, endWidth) => {
    const left = [], right = [], steps = 26;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      const at = (k) => u*u*u*p[0][k] + 3*u*u*t*p[1][k] + 3*u*t*t*p[2][k] + t*t*t*p[3][k];
      const dir = (k) => 3*u*u*(p[1][k]-p[0][k]) + 6*u*t*(p[2][k]-p[1][k]) + 3*t*t*(p[3][k]-p[2][k]);
      const dx = dir(0), dy = dir(1), len = Math.hypot(dx, dy) || 1;
      const w = (startWidth + (endWidth - startWidth) * t) / 2;
      left.push([at(0) - dy / len * w, at(1) + dx / len * w]);
      right.unshift([at(0) + dy / len * w, at(1) - dx / len * w]);
    }
    return "M" + [...left, ...right].map((q) => q.map((n) => n.toFixed(1)).join(" ")).join("L") + "Z";
  };
  // A glowing light organ: soft halo + bright center
  const glow = (x, y, r, color = "cyan") =>
    `<circle class="halo" cx="${x}" cy="${y}" r="${r * 4}" fill="url(#glow-${color})"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color === "cyan" ? "#d6fffb" : color === "blue" ? "#d9ecff" : "#fdffd6"}"/>`;
  // A row of light organs along a curve
  const lights = (n, fx, fy, r, color) =>
    Array.from({ length: n }, (_, i) => glow(fx(i / (n - 1)), fy(i / (n - 1)), r, color)).join("");

  const sardine = "M0 8C8 1 20 1 31 6L40 1L37 8L40 15L31 10C20 15 8 14 0 8Z";
  const DRAWINGS = {
    // Pacific sardine, Sardinops sagax (a little school)
    sardines: { box: "0 0 330 130", art: [[40,20,1],[98,6,.8],[120,42,1.1],[60,62,.9],[8,48,.8],[180,18,.9],[196,62,1],[132,86,.85],[70,100,1],[250,36,.8],[262,78,.95],[208,102,.8]]
      .map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="${sardine}"/>`).join("") },
    // Moorish idol, Zanclus cornutus
    idol: { box: "0 0 84 92", art: `<path d="M3 49L15 43C20 30 31 20 43 17C48 4 64 -1 82 5C68 8 62 17 60 27C64 33 66 38 66 44L77 37L74 50L78 62L66 55C64 67 58 79 48 90C47 78 37 68 27 62C18 57 13 53 3 52Z"/>
      <path class="cut" d="M26 32C31 25 36 21 41 19C36 34 36 52 42 73C36 68 31 65 27 62C22 52 22 42 26 32ZM54 21L60 27C62 31 64 34 65 38C63 50 60 64 56 77C54 60 52 40 54 21Z"/><circle class="cut" cx="19" cy="45" r="2"/>` },
    // Giant manta ray, Mobula birostris
    manta: { box: "0 0 170 150", art: `<g transform="rotate(-62 85 75) translate(15 18)"><path d="M61 18C56 11 57 4 61 0C66 5 66 12 66 17L74 17C74 12 74 5 79 0C83 4 84 11 79 18C98 22 122 36 140 64C118 54 100 58 85 72C81 76 76 79 73 80C72 92 72 104 70 118C68 104 68 92 67 80C64 79 59 76 55 72C40 58 22 54 0 64C18 36 42 22 61 18Z"/><path class="cut" d="M58 38L55 46M63 40L61 48M82 38L85 46M77 40L79 48" fill="none" stroke-width="1.6"/></g>` },
    // Giant Pacific octopus, Enteroctopus dofleini
    octopus: { box: "0 0 220 200", art: [
        [[[84,92],[50,110],[20,108],[14,142]],15,1.5], [[[88,98],[62,130],[52,160],[18,176]],15,1.5],
        [[[94,102],[82,140],[92,172],[62,194]],15,1.5], [[[102,104],[104,140],[126,160],[108,194]],15,1.5],
        [[[108,102],[128,136],[156,140],[158,184]],15,1.5], [[[112,98],[146,118],[172,112],[196,150]],15,1.5],
        [[[114,92],[152,98],[176,78],[208,98]],14,1.5], [[[82,86],[52,86],[42,62],[8,76]],13,1.5],
      ].map((a) => `<path d="${taper(...a)}"/>`).join("") +
      `<path d="M78 92C70 80 78 70 84 62C78 40 92 12 122 10C150 9 164 32 152 54C144 68 126 72 120 84C118 98 110 108 98 108C88 107 82 100 78 92Z"/><path class="cut" d="M86 76q6-5 12 0q-6 5-12 0Z"/>` },
    // A small research submersible (invented design)
    submersible: { box: "-120 0 310 130", art: `<path class="beam" d="M34 74L-118 46L-118 122Z"/>
      <path d="M58 28h54c4 0 7 3 7 7v6H52v-6c0-4 2-7 6-7Z"/><path d="M80 28v-12h14v12Z"/><path d="M50 40h76c18 0 34 10 42 22c-8 12-24 22-42 22H50Z"/>
      <circle cx="56" cy="62" r="27"/><circle class="cut" cx="54" cy="62" r="20"/><path d="M48 80c-1-12 2-15 7-15s9 4 9 15ZM56 50a6 6 0 1 1-.1 0Z"/>
      <path d="M160 58h10v-16h6v40h-6v-16h-10Z"/><path d="M52 98h84a4 4 0 0 1 0 8H46c-8 0-12-4-15-9l5-2c2 2 6 3 10 3ZM66 82h6v18h-6ZM116 82h6v18h-6Z"/>
      <path class="cut" d="M96 58h40M96 66h32" fill="none" stroke-width="2.5"/>${glow(33, 74, 3, "warm")}` },
    // Spotted lanternfish, Myctophum punctatum (first glow of the dive)
    lanternfish: { box: "0 0 260 120", art: [[20,16,1],[110,2,.8],[92,58,1.15],[176,40,.9],[14,76,.8],[190,84,.75]]
      .map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 12C4 4 14 1 24 5C34 7 42 10 48 11L60 3L56 12L60 21L48 14C38 18 26 22 16 21C7 20 1 17 0 12Z"/><circle class="cut" cx="9" cy="10" r="3"/>${lights(6, (t) => 11 + t * 34, (t) => 18.5 - t * t * 4, 1, "blue")}</g>`).join("") },
    // Sperm whale, Physeter macrocephalus
    spermwhale: { box: "0 0 250 84", art: `<path d="M4 32C3 16 14 9 40 8C82 5 124 9 152 21C158 19 164 19 168 25C184 31 196 35 208 37C216 27 230 19 246 20C241 29 234 36 229 41C235 48 239 57 239 66C225 63 214 55 207 47C182 58 152 66 118 67C98 68 80 66 66 62L70 56L18 50C9 47 5 41 4 32Z"/><path d="M22 53L68 59C64 65 58 66 52 65C40 64 28 59 22 53Z"/><path d="M84 60C86 70 94 79 104 81C106 73 104 66 100 60Z"/><circle class="cut" cx="72" cy="46" r="1.8"/>` },
    // Sloane's viperfish, Chauliodus sloani
    viperfish: { box: "0 0 230 100", art: `<path d="${taper([[62,40],[58,18],[40,8],[24,14]], 2.4, .8)}"/><path d="M12 40C18 28 34 24 48 30C96 32 150 40 196 46L218 33L211 48L220 64L196 53C150 60 96 62 54 58C46 58 40 54 36 48Z"/>
      <path d="M44 50C38 62 28 74 12 78C8 76 8 73 12 72C22 68 30 58 34 46Z"/><path d="M170 43l14-10 2 12ZM168 58l14 8 2-10Z"/>
      <path class="teeth" d="M15 41l1 17M21 42l0 11M28 44l-1 8M14 73l-3-17M20 70l-2-13M27 64l-1-9"/>
      <circle cx="32" cy="36" r="4" fill="#bff7ff"/><circle cx="32" cy="36" r="1.8" fill="#02101c"/>${glow(23, 14, 1.8)}${lights(15, (t) => 52 + t * 142, (t) => 56 - t * 4.5 + Math.sin(t * 3) * 1.5, 1.3)}` },
    // Gulper (pelican) eel, Eurypharynx pelecanoides: the light is at the tip of its tail
    gulper: { box: "0 0 300 130", art: `<path d="${taper([[84,40],[160,18],[190,110],[286,62]], 24, 1.2)}"/><path d="M12 34C22 24 40 20 62 22C78 23 92 28 98 38C96 62 78 88 46 90C28 90 16 82 12 74C26 76 40 74 48 66C40 52 28 42 12 34Z"/>
      <path class="cut" d="M56 38C64 52 62 68 52 80M70 36C78 50 76 66 66 80M84 38C88 48 86 60 80 70" fill="none" stroke-width="1.2"/><circle cx="20" cy="31" r="1.8" fill="#bff7ff"/>${glow(286, 62, 2.6, "blue")}` },
    // Whipnose angler, Gigantactis vanhoeffeni
    whipnose: { box: "0 0 290 110", art: `<path d="${taper([[142,54],[110,10],[60,6],[22,48]], 2.6, 1)}"/><path d="M138 60C142 50 156 45 172 46C196 47 216 52 232 56L262 34L248 58L268 84L232 66C214 74 188 80 168 78C154 77 144 72 138 68L156 64Z"/><path d="M206 50l14-12 4 14ZM204 76l14 10 4-14Z"/><path class="teeth" d="M141 60l1 4M146 60l1 4M151 60l0 4"/><circle cx="160" cy="54" r="1.6" fill="#bff7ff"/>${glow(22, 48, 3.4)}` },
    // Crown jelly, Atolla wyvillei
    atolla: { box: "0 0 130 190", art: [[32,52,14,110],[42,56,30,130],[54,58,50,126],[66,58,70,134],[78,58,84,122],[90,56,104,130],[100,52,120,108]]
        .map(([x, y, x2, y2]) => `<path class="thread" d="M${x} ${y}C${x} ${y + 26} ${x2 + 8} ${y2 - 34} ${x2} ${y2}"/>`).join("") + `<path class="thread" d="M60 58C50 100 82 130 62 188"/>
      <path d="M30 40C32 18 46 8 65 8S98 18 100 40Z"/><path d="M24 42H106C112 48 110 56 102 60C98 56 94 62 88 60S78 64 72 62 62 64 56 62 46 64 40 60 32 58 28 60C20 56 18 48 24 42Z"/>
      ${lights(11, (t) => 27 + t * 76, (t) => 45 + Math.sin(t * Math.PI) * 6, 1.4, "blue")}` },
  };

  /* ===== 3. CREATURES =====
     Edit, copy or delete lines to change who appears.
       art     name of a drawing above
       near    which part of the page it lives beside
       y       how far down that part (0 = top, 1 = bottom)
       x       how far across the screen (0 = left edge, 1 = right edge)
       size    width in pixels
       cross   seconds to swim across the whole screen (leave out to float in place)
       flip    true = face right
       label   common name + species
       tone    how strongly it stands out (0 to 1)
       phone   false = hide on small screens
       phoneY  a different y for small screens */
  const CREATURES = [
    // Sunlight zone
    { art: "sardines", near: ".hero", y: 0.84, size: 300, cross: 75, tone: 0.5 },
    { art: "manta",    near: ".hero", y: 0.46, x: 0.79, size: 210, label: ["Giant manta ray", "Mobula birostris"], tone: 0.75, phone: false },
    { art: "idol",     near: ".hero", y: 0.70, x: 0.63, size: 58,  label: ["Moorish idol", "Zanclus cornutus"], tone: 0.75, phone: false },
    { art: "idol",     near: ".hero", y: 0.61, x: 0.69, size: 38,  tone: 0.55, phone: false },
    { art: "sardines", near: "#featured", y: 0.05, size: 250, cross: 95, flip: true, tone: 0.45 },
    { art: "idol",     near: "#featured", y: 0.20, x: 0.045, size: 48, flip: true, tone: 0.6, phone: false },
    // Twilight zone
    { art: "octopus",     near: ".wave", y: 0.20, x: 0.27, size: 210, label: ["Giant Pacific octopus", "Enteroctopus dofleini"], tone: 0.8 },
    { art: "submersible", near: ".wave", y: 0.55, size: 270, cross: 110, tone: 0.9 },
    { art: "lanternfish", near: "#featured", y: 0.965, x: 0.80, size: 210, label: ["Spotted lanternfish", "Myctophum punctatum"], tone: 0.9 },
    // Midnight zone
    { art: "spermwhale", near: "#wip", y: 0.10, x: 0.72, size: 330, label: ["Sperm whale", "Physeter macrocephalus"], tone: 0.8 },
    { art: "atolla",     near: "#skills", y: 0.09, x: 0.78, size: 100, label: ["Crown jelly", "Atolla wyvillei"], tone: 1 },
    { art: "viperfish",  near: "#contact", y: 0.28, x: 0.17, phoneY: 0.03, size: 270, label: ["Sloane's viperfish", "Chauliodus sloani"], tone: 1 },
    { art: "whipnose",   near: "#contact", y: 0.26, x: 0.80, size: 290, label: ["Whipnose angler", "Gigantactis vanhoeffeni"], tone: 1, phone: false },
    { art: "gulper",     near: "#contact", y: 0.86, x: 0.21, phoneY: 0.97, size: 310, flip: true, label: ["Gulper eel", "Eurypharynx pelecanoides"], tone: 1 },
    { art: "viperfish",  near: "#contact", y: 0.80, x: 0.79, size: 190, flip: true, tone: 0.9, phone: false },
  ];

  /* ===== 4. BUILD ===== */
  const wave = (d, cls) => `<path class="${cls}" d="${d}"/>`;
  const edge = `<svg class="zone-edge" viewBox="0 0 1440 120" preserveAspectRatio="none">
    ${wave("M0 40C180 0 320 70 560 44S980 6 1180 40 1380 60 1440 36V121H0Z", "e1")}
    ${wave("M0 66C220 96 380 34 640 66S1040 100 1220 66 1390 54 1440 70V121H0Z", "e2")}
    ${wave("M0 100C200 70 420 116 700 96S1140 74 1440 104V121H0Z", "e3")}</svg>`;
  const gradient = (id, color) => `<radialGradient id="glow-${id}"><stop offset="0" stop-color="${color}" stop-opacity=".85"/><stop offset=".35" stop-color="${color}" stop-opacity=".3"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

  const ocean = document.createElement("div");
  ocean.className = "ocean";
  ocean.setAttribute("aria-hidden", "true");
  ocean.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>${gradient("cyan", "#4ff5e6")}${gradient("blue", "#5aa9ff")}${gradient("warm", "#f4f2b0")}</defs></svg>` +
    ZONES.map((z, i) => `<div class="zone zone-${z.id}">${i ? edge : '<div class="sun"></div><div class="rays"></div>'}<p class="zone-name">${z.name} <span>${z.depth}</span></p></div>`).join("") +
    `<svg class="seafloor" viewBox="0 0 1440 170" preserveAspectRatio="none"><path class="far" d="M0 90L70 62 130 84 210 40 290 76 380 98 520 88 640 112 800 100 930 116 1050 84 1130 50 1200 78 1290 34 1370 70 1440 52V171H0Z"/><path d="M0 128L90 104 170 126 260 92 350 128 500 140 700 134 900 146 1040 126 1140 98 1230 124 1330 88 1440 116V171H0Z"/></svg>`;

  const swimmers = CREATURES.map((c, i) => {
    const el = document.createElement("div");
    const d = DRAWINGS[c.art];
    el.className = `creature art-${c.art}${c.cross ? " cross" : ""}${c.flip ? " flip" : ""}${c.phone === false ? " no-phone" : ""}`;
    el.style.cssText = `--size:${c.size}px;--tone:${c.tone};--x:${(c.x ?? 0) * 100}vw;--time:${c.cross || 9 + (i * 1.7) % 5}s;--delay:${-(i * 13 + 34) % 60}s`;
    el.innerHTML = `<div class="swim"><svg viewBox="${d.box}">${d.art}</svg>${c.label ? `<p>${c.label[0]}<em>${c.label[1]}</em></p>` : ""}</div>`;
    ocean.appendChild(el);
    return { el, c, target: document.querySelector(c.near) };
  }).filter((s) => s.target);
  document.body.prepend(ocean);

  const zoneEls = [...ocean.querySelectorAll(".zone")];
  const pageTop = (el) => el.getBoundingClientRect().top + window.scrollY;

  // Lines the zones and animals up with the page. Runs again if the page changes size.
  function layout() {
    const total = document.body.offsetHeight;
    const isPhone = window.innerWidth <= 760;
    const tops = ZONES.map((z) => (z.startsAt ? pageTop(document.querySelector(z.startsAt)) : 0));
    zoneEls.forEach((el, i) => {
      el.style.top = tops[i] + "px";
      el.style.height = (tops[i + 1] ?? total) - tops[i] + "px";
    });
    swimmers.forEach(({ el, c, target }) => { el.style.top = pageTop(target) + target.getBoundingClientRect().height * (isPhone ? c.phoneY ?? c.y : c.y) + "px"; });
    // Tell the scroll tracker where the zones are, so its depth matches the background
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (window.setDiveZones && maxScroll > 0) {
      window.setDiveZones((tops[1] - window.innerHeight / 2) / maxScroll, (tops[2] - window.innerHeight / 2) / maxScroll);
    }
  }
  layout();
  window.addEventListener("load", layout);
  new ResizeObserver(layout).observe(document.body);
}
