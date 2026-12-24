// Infinite, loosely placed gallery.
// All numbers are Figma px (desktop: 1512 frame, 8 right-hand columns;
// mobile: 393 frame, 4 columns); CSS turns them into real px via --u.

const gallery = document.getElementById("gallery");
const pictures = ["assets/images/drawing1.webp"]; // add more drawings here

const RATIO = 2914 / 2000; // picture height / width

// step = column + gutter, gap = random space above a picture,
// first = first screen as in the Figma mockup: [column, span, y]
const DESKTOP = {
  frame: 1512, cols: 8, step: 125, gutter: 12, gap: [40, 280],
  first: [[0, 3, 0], [3, 2, 329], [5, 3, 238], [0, 3, 766], [4, 2, 916]],
};
const MOBILE = {
  frame: 393, cols: 4, step: 98.25, gutter: 8, gap: [24, 110],
  first: [[0, 2, 162], [2, 2, 300], [0, 3, 640]],
};

const mobile = window.matchMedia("(max-width: 767px)"); // same as in style.css
let layout;
let skyline; // lowest free point of every column
let count;

const heightOf = (span) => (span * layout.step - layout.gutter) * RATIO;

function place(c, span, y) {
  const img = document.createElement("img");
  img.className = "item";
  img.src = pictures[count % pictures.length];
  img.alt = "Рисунок";
  img.loading = "lazy";
  img.decoding = "async";
  img.style.setProperty("--c", c);
  img.style.setProperty("--span", span);
  img.style.setProperty("--y", Math.round(y));
  gallery.appendChild(img);
  count++;

  const bottom = y + heightOf(span);
  for (let i = c; i < c + span; i++) skyline[i] = bottom;
}

const rand = (min, max) => min + Math.random() * (max - min);

function addRandom() {
  const span = Math.random() < 0.5 ? 2 : 3;

  // where could it start, and how high could it go there?
  const options = [];
  for (let c = 0; c <= layout.cols - span; c++) {
    options.push({ c, top: Math.max(...skyline.slice(c, c + span)) });
  }
  // pick one of the higher spots, not always the very highest -> a bit chaotic
  options.sort((a, b) => a.top - b.top);
  const pick = options[Math.floor(Math.random() * Math.min(3, options.length))];

  place(pick.c, span, pick.top + rand(...layout.gap));
}

function fill() {
  // keep about two screens of pictures below the viewport
  const u = window.innerWidth / layout.frame;
  const needed = (window.scrollY + window.innerHeight * 3) / u;
  while (Math.min(...skyline) < needed) addRandom();
  gallery.style.height = `calc(${Math.max(...skyline) + layout.gutter} * var(--u))`;
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { fill(); ticking = false; });
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);

function build() {
  layout = mobile.matches ? MOBILE : DESKTOP;
  skyline = new Array(layout.cols).fill(0);
  count = 0;
  gallery.replaceChildren();
  layout.first.forEach((item) => place(...item));
  fill();
}

// mobile menu
const toggle = document.querySelector(".toggle");

function setOpen(open) {
  document.documentElement.classList.toggle("info-open", open);
  toggle.setAttribute("aria-expanded", open);
}

toggle.addEventListener("click", () => {
  setOpen(toggle.getAttribute("aria-expanded") !== "true");
});
// a tap anywhere except the links closes it
document.getElementById("info").addEventListener("click", (e) => {
  if (!e.target.closest("a")) setOpen(false);
});
window.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });

mobile.addEventListener("change", () => { setOpen(false); build(); });
build();
