// ========== 1. THEME TOGGLE ==========
const root = document.documentElement;          // the <html> tag
const toggle = document.getElementById("theme-toggle");

// If the visitor picked a theme before, use it again
const saved = localStorage.getItem("theme");
if (saved) root.dataset.theme = saved;

toggle.addEventListener("click", () => {
  // Work out which theme is showing right now
  const isDark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;

  const next = isDark ? "light" : "dark";
  root.dataset.theme = next;                    // CSS swaps the colors
  localStorage.setItem("theme", next);          // remember for next visit
});

// ========== 2. GALLERY ARROWS + COUNTER ==========
document.querySelectorAll(".gallery").forEach((gallery) => {
  const total = gallery.children.length;
  if (total < 2) return;                        // single photo: no controls

  // Wrap the gallery so buttons can sit on top of it
  const wrap = document.createElement("div");
  wrap.className = "gallery-wrap";
  gallery.before(wrap);
  wrap.append(gallery);

  // Build the buttons and counter
  const prev = document.createElement("button");
  prev.className = "gallery-btn prev";
  prev.textContent = "‹";
  prev.setAttribute("aria-label", "Previous photo");

  const next = document.createElement("button");
  next.className = "gallery-btn next";
  next.textContent = "›";
  next.setAttribute("aria-label", "Next photo");

  const count = document.createElement("span");
  count.className = "gallery-count";
  wrap.append(prev, next, count);

  // Which photo is showing (0 = first)
  const current = () => Math.round(gallery.scrollLeft / gallery.clientWidth);

  const goTo = (i) => {
    const index = (i + total) % total;          // wraps around at the ends
    gallery.scrollTo({ left: index * gallery.clientWidth, behavior: "smooth" });
  };

  prev.addEventListener("click", () => goTo(current() - 1));
  next.addEventListener("click", () => goTo(current() + 1));

  // Update the counter on arrow clicks AND finger swipes
  const update = () => (count.textContent = `${current() + 1} / ${total}`);
  gallery.addEventListener("scroll", update);
  update();
});
// ========== 3. LIGHTBOX (click to enlarge) ==========
const box = document.createElement("div");
box.className = "lightbox";
box.innerHTML = `
  <button class="lb-close" aria-label="Close">×</button>
  <button class="lb-btn lb-prev" aria-label="Previous photo">‹</button>
  <img class="lb-img" alt="">
  <button class="lb-btn lb-next" aria-label="Next photo">›</button>
  <p class="lb-caption"></p>`;
document.body.append(box);

const lbImg = box.querySelector(".lb-img");
const lbCaption = box.querySelector(".lb-caption");
let photos = [];   // the photos in the gallery that was clicked
let index = 0;     // which one is showing

const showPhoto = (i) => {
  index = (i + photos.length) % photos.length;   // wraps around at the ends
  lbImg.src = photos[index].src;
  lbImg.alt = photos[index].alt;
  lbCaption.textContent = `${photos[index].alt} · ${index + 1} / ${photos.length}`;
};

const openLightbox = (gallery, img) => {
  photos = [...gallery.querySelectorAll("img")];
  box.classList.toggle("single", photos.length < 2);   // hide arrows for 1 photo
  showPhoto(photos.indexOf(img));
  box.classList.add("open");
  document.body.style.overflow = "hidden";            // stop page scrolling behind it
};

const closeLightbox = () => {
  box.classList.remove("open");
  document.body.style.overflow = "";
};

// Clicking any gallery photo opens it
document.querySelectorAll(".gallery img").forEach((img) => {
  img.addEventListener("click", () => openLightbox(img.closest(".gallery"), img));
});

// Buttons
box.querySelector(".lb-prev").addEventListener("click", () => showPhoto(index - 1));
box.querySelector(".lb-next").addEventListener("click", () => showPhoto(index + 1));
box.querySelector(".lb-close").addEventListener("click", closeLightbox);
box.addEventListener("click", (e) => { if (e.target === box) closeLightbox(); });

// Keyboard
document.addEventListener("keydown", (e) => {
  if (!box.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showPhoto(index - 1);
  if (e.key === "ArrowRight") showPhoto(index + 1);
});

// Swipe on phones (a 50px+ drag counts as a swipe)
let startX = 0;
box.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
box.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50 && photos.length > 1) showPhoto(index + (dx < 0 ? 1 : -1));
});

// ========== END OF FILE ==========