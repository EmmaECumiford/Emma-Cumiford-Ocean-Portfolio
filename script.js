/* ===========================================
   1. BUBBLES + MARINE SNOW
   Draws specks on a <canvas> fixed behind the page.
   Near the surface they are bubbles that rise. Deeper down they turn into
   marine snow, which sinks.
   =========================================== */

// EDIT these to change the look of each layer
const SPECK_LAYERS = [
  { count: 60, size: 0.8, speed: 0.05, brightness: 0.25 }, // far: tiny, dim, slow
  { count: 34, size: 1.4, speed: 0.15, brightness: 0.35 }, // middle
  { count: 12, size: 2.4, speed: 0.30, brightness: 0.40 }, // near: big, bright, fast
];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.createElement("canvas");
canvas.className = "specks";
canvas.setAttribute("aria-hidden", "true");
document.body.prepend(canvas);
const ctx = canvas.getContext("2d");

let width, height, specks = [];
let depth = 0;   // current depth in meters, set by the dive tracker below

function makeSpecks() {
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  specks = [];
  SPECK_LAYERS.forEach((layer) => {
    // scale the count with screen size so phones aren't overcrowded
    const n = Math.round(layer.count * (width * height) / (1440 * 900));
    for (let i = 0; i < n; i++) {
      specks.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer.size * (0.7 + Math.random() * 0.6),
        speed: layer.speed,
        brightness: layer.brightness,
        sway: Math.random() * Math.PI * 2, // each one drifts out of sync
      });
    }
  });
}

let lastTime = 0;
function drawSpecks(time) {
  const seconds = Math.min((time - lastTime) / 1000, 0.1);
  lastTime = time;
  ctx.clearRect(0, 0, width, height);
  const inSunlight = depth < 200;
  ctx.fillStyle = ctx.strokeStyle = inSunlight ? "#f1fbe9" : "#bfe6f0";
  ctx.lineWidth = 1;

  for (const s of specks) {
    // bubbles go up, marine snow goes down
    if (!reduceMotion) s.y += (inSunlight ? -90 : 40) * s.speed * seconds;
    // move with scroll, wrapping around so they never run out
    const y = ((s.y - window.scrollY * s.speed) % height + height) % height;
    const x = s.x + Math.sin(time / 1800 + s.sway) * 6;
    ctx.globalAlpha = s.brightness;
    ctx.beginPath();
    ctx.arc(x, y, inSunlight ? s.r * 1.7 : s.r, 0, Math.PI * 2);
    if (inSunlight) ctx.stroke(); else ctx.fill();
  }
  ctx.globalAlpha = 1;
}

makeSpecks();
window.addEventListener("resize", () => { makeSpecks(); drawSpecks(lastTime); });


/* ===========================================
   2. DIVE TRACKER
   A depth line on the right side. One animal at a time dives down it as you
   scroll. When it reaches the deepest its species has been recorded, it swims
   back up to the top of its range and the next animal takes over.
   =========================================== */

// EDIT the divers here. "from" and "to" are depths in meters.
// Depth records: green turtle 135 m (Rice & Balazs 2008), ocean sunfish 844 m
// (Potter & Howell 2011), Cuvier's beaked whale 2,992 m (Schorr et al. 2014).
// Humpback anglerfish live down to about 4,500 m (FishBase).
const DIVERS = [
  { name: "Green sea turtle", species: "Chelonia mydas", from: 0, to: 135, size: 54, box: "0 0 120 82", art: `
      <path d="M50 28C46 18 46 10 38 2C54 4 64 13 66 24Z"/><path d="M34 40C26 30 12 29 7 37C5 43 10 47 18 47C26 48 32 47 36 45Z"/>
      <path d="M92 47C97 55 105 60 115 60C111 52 106 47 100 44Z"/><path d="M32 42C40 24 62 18 82 25C95 30 103 39 108 46C92 55 56 57 32 46Z"/>
      <path d="M44 47C44 60 34 73 18 80C36 81 56 70 63 50Z"/>
      <path class="line" d="M46 34L58 30 70 33 82 31 92 37M58 30L56 42 68 48 80 42 82 31M56 42L42 45M80 42L96 46M68 48L68 53"/><circle class="eye" cx="15" cy="37" r="1.9"/>` },
  { name: "Ocean sunfish", species: "Mola mola", from: 135, to: 844, size: 50, box: "0 0 100 120", art: `
      <path d="M56 38C61 23 69 9 78 1C82 14 82 30 81 46Z"/><path d="M56 82C61 97 69 111 78 119C82 106 82 90 81 74Z"/>
      <path d="M5 60C8 44 30 32 54 33C70 34 80 40 84 46Q91 49 87 54Q93 58 88 62Q92 67 86 70Q88 76 82 78C74 86 60 88 50 87C28 87 8 76 5 60Z"/>
      <path class="line" d="M81 45C77 54 77 66 81 77M40 55C47 51 54 55 53 61C51 66 44 67 40 64Z"/><circle class="eye" cx="20" cy="54" r="3"/><circle class="eye" cx="6.500" cy="60" r="1.6"/>` },
  { name: "Cuvier's beaked whale", species: "Ziphius cavirostris", from: 844, to: 2992, size: 74, box: "0 0 164 62", art: `
      <path d="M4 32C6 27 12 26 20 20C34 12 62 10 90 14L98 15C100 10 105 7 111 6C109 12 110 17 113 20C126 24 138 28 146 29C150 23 156 18 163 16C161 24 158 30 157 33C159 38 161 44 160 50C154 46 148 40 144 36C126 40 104 45 80 46C54 47 28 45 14 39C9 38 5 35 4 32Z"/>
      <path d="M46 42C48 49 55 56 63 57C63 51 61 46 58 43Z"/><path class="line" d="M5 33C12 34 18 34 24 32M60 20l12 3M66 34l14-4M90 26l10 5"/><circle class="eye" cx="30" cy="28" r="1.8"/>` },
  { name: "Humpback anglerfish", species: "Melanocetus johnsonii", from: 2992, to: 4000, size: 54, box: "0 -6 104 92", art: `
      <circle class="lure-glow" cx="12" cy="13" r="15"/><path class="rod" d="M38 26C34 8 20 0 12 11"/><circle class="lure" cx="12" cy="13" r="3.600"/>
      <path d="M14 44C18 28 36 18 56 22C70 25 80 34 85 42L101 30C98 42 98 54 102 66L85 55C78 70 60 80 42 78C26 77 15 70 9 60L20 62C28 62 33 59 35 54C30 48 22 45 14 44Z"/>
      <path d="M62 24l14-9 3 15ZM62 74l13 9 3-15Z"/><path class="fang" d="M18 45l1 7M24 47l0 7M30 50l-1 5M14 61l1-7M20 62l1-7M27 61l0-6"/><path class="line" d="M58 48C66 46 70 52 67 58C62 60 57 56 58 48Z"/><circle class="eye" cx="38" cy="38" r="2"/>` },
];
const DEEPEST = 4000;           // depth at the bottom of every page
let zoneStops = [0.27, 0.56];   // how far down the page the twilight and midnight zones start

const tracker = document.createElement("div");
tracker.className = "scroll-tracker";
tracker.setAttribute("aria-hidden", "true");
tracker.innerHTML = `<div class="track-fill"></div><i class="tick"></i><i class="tick"></i>` +
  DIVERS.map((d) => `<div class="diver" style="--w:${d.size}px"><svg viewBox="${d.box}">${d.art}</svg></div>`).join("") +
  `<p class="readout"><b></b><span></span><em></em></p>`;
document.body.appendChild(tracker);

const fill = tracker.querySelector(".track-fill");
const ticks = tracker.querySelectorAll(".tick");
const [depthText, nameText, speciesText] = tracker.querySelector(".readout").children;
const divers = [...tracker.querySelectorAll(".diver")].map((el, i) => ({ ...DIVERS[i], el, at: null, tilt: 0 }));

// Scroll position (0 to 1) -> depth in meters, and back again
function progressToDepth(p) {
  const [a, b] = zoneStops;
  if (p < a) return 200 * p / a;
  if (p < b) return 200 + 800 * (p - a) / (b - a);
  return 1000 + (DEEPEST - 1000) * (p - b) / (1 - b);
}
function depthToProgress(m) {
  const [a, b] = zoneStops;
  if (m < 200) return a * m / 200;
  if (m < 1000) return a + (b - a) * (m - 200) / 800;
  return b + (1 - b) * (m - 1000) / (DEEPEST - 1000);
}

let shownDiver = null;
function updateTracker(seconds) {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
  depth = progressToDepth(progress);
  fill.style.height = progress * 100 + "%";
  const active = divers.find((d) => depth <= d.to) || divers[divers.length - 1];

  divers.forEach((d) => {
    // the active animal follows you; everyone else waits at the top of their range
    const target = depthToProgress(d === active ? depth : d.from);
    if (d.at === null || reduceMotion) d.at = target;
    const move = (target - d.at) * Math.min(1, seconds * (d === active ? 6 : 2));
    d.at += move;
    // nose down while diving, nose up while climbing
    const speed = seconds > 0 ? move / seconds : 0;
    const tilt = reduceMotion ? 0 : Math.max(-55, Math.min(55, -speed * 500));
    d.tilt += (tilt - d.tilt) * Math.min(1, seconds * 5);
    d.el.style.top = d.at * 100 + "%";
    d.el.style.rotate = d.tilt.toFixed(1) + "deg";
    d.el.classList.toggle("active", d === active);
  });

  depthText.textContent = Math.round(depth).toLocaleString("en-US") + " m";
  if (active !== shownDiver) {
    shownDiver = active;
    nameText.textContent = active.name;
    speciesText.textContent = active.species;
  }
}

// The home page calls this so the tracker matches the background zones
window.setDiveZones = (twilight, midnight) => {
  const a = Math.min(Math.max(twilight, 0.05), 0.85);
  zoneStops = [a, Math.min(Math.max(midnight, a + 0.05), 0.95)];
  ticks.forEach((tick, i) => { tick.style.top = zoneStops[i] * 100 + "%"; });
  if (reduceMotion) updateTracker(0);
};
window.setDiveZones(...zoneStops);

let lastFrame = 0;
function animate(time) {
  const seconds = Math.min((time - lastFrame) / 1000, 0.1);
  lastFrame = time;
  updateTracker(seconds);
  drawSpecks(time);
  if (!reduceMotion) requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
if (reduceMotion) {
  const still = () => { updateTracker(0); drawSpecks(0); };
  window.addEventListener("scroll", still, { passive: true });
  window.addEventListener("resize", still);
}


/* ===========================================
   3. PROJECT FILTER BUTTONS (only runs on the Projects page)
   Each card has data-category="...". Clicking a button hides the
   cards that don't match.
   =========================================== */

const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("active", b === button));
    projectCards.forEach((card) => {
      const categories = card.dataset.category.split(" ");
      card.classList.toggle("hidden", filter !== "all" && !categories.includes(filter));
    });
  });
});
