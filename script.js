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

// ========== END OF FILE ==========