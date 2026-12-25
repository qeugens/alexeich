// Infinite, loosely placed gallery.
// All numbers are Figma px (desktop: 1512 frame, 8 right-hand columns;
// mobile: 393 frame, 4 columns); CSS turns them into real px via --u.

const gallery = document.getElementById("gallery");
const pictures = ["assets/images/drawing1.webp"]; // add more drawings here

const RATIO = 2914 / 2000; // picture height / width

// Vertical rhythm: every picture is 1–5 modules away from the previous one.
// Standing beside it (no shared columns) -> counted from its top,
// standing below it (shared columns)     -> counted from its bottom.
const MODULE = 88;
const MAX_MODULES = 5;

// step = column + gutter, sizes = allowed widths in columns, top = space above the feed,
// first = first pictures as in the Figma mockup: [column, span, modules]
const DESKTOP = {
  frame: 1512, cols: 8, step: 125, gutter: 12, sizes: [2, 3, 4], top: 0,
  first: [[0, 3, 0], [3, 2, 1], [5, 2, 2], [4, 4, 3], [1, 3, 5]],
};
const MOBILE = {
  frame: 393, cols: 4, step: 98.25, gutter: 8, sizes: [2, 3], top: 162,
  first: [[0, 2, 0], [2, 2, 1], [0, 3, 1]],
};

const mobile = window.matchMedia("(max-width: 767px)"); // same as in style.css
let layout;
let skyline; // lowest free point of every column
let last;    // previous picture: { c, span, top, bottom }
let count;

const heightOf = (span) => (span * layout.step - layout.gutter) * RATIO;

// where the modules are counted from for a picture in these columns
function baseFor(c, span) {
  if (!last) return layout.top;
  const below = c < last.c + last.span && last.c < c + span;
  return below ? last.bottom : last.top;
}

function place(c, span, modules) {
  const y = baseFor(c, span) + modules * MODULE;
  const img = document.createElement("img");
  img.className = "item";
  img.src = pictures[count % pictures.length];
  img.alt = "Рисунок";
  img.loading = "lazy";
  img.decoding = "async";
  img.style.setProperty("--c", c);
  img.style.setProperty("--span", span);
  img.style.setProperty("--y", y.toFixed(2));
  gallery.appendChild(img);
  count++;

  const bottom = y + heightOf(span);
  for (let i = c; i < c + span; i++) skyline[i] = bottom;
  last = { c, span, top: y, bottom };
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function addRandom() {
  // every place and width that fits, with the module counts that keep
  // at least one module of air under the pictures above
  const options = [];
  for (const span of layout.sizes) {
    for (let c = 0; c <= layout.cols - span; c++) {
      const base = baseFor(c, span);
      const above = Math.max(...skyline.slice(c, c + span));
      const modules = [];
      for (let m = 1; m <= MAX_MODULES; m++) {
        if (base + m * MODULE >= above + MODULE - 0.01) modules.push(m);
      }
      if (modules.length) options.push({ c, span, above, modules, beside: base === last.top });
    }
  }

  // mostly side by side, sometimes one under another (3 of 4 in the mockup)
  const beside = options.filter((o) => o.beside);
  const below = options.filter((o) => !o.beside);
  const group = beside.length && Math.random() < 0.75 ? beside : below;

  // any width, then one of the two emptiest places for it -> a bit chaotic, no big holes
  const span = pick([...new Set(group.map((o) => o.span))]);
  const spots = group.filter((o) => o.span === span).sort((a, b) => a.above - b.above);
  const spot = pick(spots.slice(0, 2));
  place(spot.c, span, pick(spot.modules));
}

function fill() {
  // keep about two screens of pictures below the viewport
  const u = window.innerWidth / layout.frame;
  const needed = (window.scrollY + window.innerHeight * 3) / u;
  while (last.top < needed) addRandom();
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
  last = null;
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
