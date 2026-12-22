// Infinite, loosely placed gallery on the 8 right-hand grid columns.
// All numbers are Figma px (1512 frame); CSS turns them into real px via --u.

const gallery = document.getElementById("gallery");
const pictures = ["assets/images/drawing1.png"]; // add more drawings here

const COLS = 8;
const STEP = 125;          // column + gutter
const GUTTER = 12;
const RATIO = 2914 / 2000; // picture height / width
const heightOf = (span) => (span * STEP - GUTTER) * RATIO;

// lowest free point of every column
const skyline = new Array(COLS).fill(0);
let count = 0;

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

// first screen, as in the Figma mockup
place(0, 3, 0);    // big, cols 5–7
place(3, 2, 329);  // small, cols 8–9
place(5, 3, 238);  // big, cols 10–12
place(0, 3, 766);  // big, cols 5–7
place(4, 2, 916);  // small, cols 9–10

const rand = (min, max) => min + Math.random() * (max - min);

function addRandom() {
  const span = Math.random() < 0.5 ? 2 : 3;

  // where could it start, and how high could it go there?
  const options = [];
  for (let c = 0; c <= COLS - span; c++) {
    options.push({ c, top: Math.max(...skyline.slice(c, c + span)) });
  }
  // pick one of the higher spots, not always the very highest -> a bit chaotic
  options.sort((a, b) => a.top - b.top);
  const pick = options[Math.floor(Math.random() * Math.min(3, options.length))];

  place(pick.c, span, pick.top + rand(40, 280));
}

function fill() {
  // keep about two screens of pictures below the viewport
  const u = window.innerWidth / 1512;
  const needed = (window.scrollY + window.innerHeight * 3) / u;
  while (Math.min(...skyline) < needed) addRandom();
  gallery.style.height = `calc(${Math.max(...skyline) + 12} * var(--u))`;
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { fill(); ticking = false; });
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
fill();
