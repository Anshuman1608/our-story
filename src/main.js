import { SITE_CONFIG } from "./config.js";

const body = document.body;
const story = document.querySelector("#story");
const chaptersRoot = document.querySelector("#chapters");
const railList = document.querySelector("#rail-list");
const replayButton = document.querySelector("#replay-button");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const indiaDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const MOODS = ["dusk", "gold", "rose", "night"];
let countdownInterval = null;
let scrollFrame = null;
let revealObserver = null;
let pages = [];
let railLinks = [];
let activeIndex = -1;

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

const pad = (number) => String(number).padStart(2, "0");

/* ---------- Decorative flowers (inline SVG, no image files) ---------- */

const FLOWER_SETS = {
  // [x, y, size, colour index] on a 300 x 260 canvas, drawn from the top corner.
  left: [[42, 38, 30, 0], [98, 30, 24, 1], [28, 96, 26, 1], [84, 88, 32, 0], [146, 54, 22, 2], [52, 150, 24, 0], [120, 124, 20, 1], [190, 34, 18, 0], [22, 196, 18, 2], [158, 100, 16, 0]],
  right: [[44, 34, 28, 1], [100, 44, 22, 0], [30, 92, 30, 0], [88, 100, 22, 2], [150, 30, 20, 1], [44, 152, 20, 1], [126, 78, 16, 0]],
  sprig: [[30, 28, 20, 0], [58, 40, 16, 1], [40, 58, 14, 2]],
};
const FLOWER_COLOURS = [["#ff5fa8", "#d81b78"], ["#ff8cc0", "#e84a93"], ["#ffd0e2", "#f58ab5"]];

function flowerSVG(kind) {
  const set = FLOWER_SETS[kind] || FLOWER_SETS.sprig;
  const size = kind === "sprig" ? [90, 80] : [300, 260];
  const leaves = set.map(([x, y, s], i) => {
    const angle = (i * 67) % 360;
    return `<path d="M0 0c${s * 0.5}-${s * 0.5} ${s * 1.1}-${s * 0.35} ${s * 1.5} 0-${s * 0.4} ${s * 0.35}-${s} ${s * 0.5}-${s * 1.5} 0Z" transform="translate(${x} ${y}) rotate(${angle})" fill="${i % 2 ? "#5f8a3c" : "#7aa64a"}"/>`;
  }).join("");
  const blooms = set.map(([x, y, s, c]) => {
    const [petal, heart] = FLOWER_COLOURS[c];
    const petals = [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="${-s * 0.42}" rx="${s * 0.3}" ry="${s * 0.46}" transform="rotate(${a})" fill="${petal}"/>`).join("");
    return `<g transform="translate(${x} ${y})">${petals}<circle r="${s * 0.2}" fill="${heart}"/><circle r="${s * 0.09}" fill="#ffe27a"/></g>`;
  }).join("");
  return `<svg viewBox="0 0 ${size[0]} ${size[1]}" focusable="false">${leaves}${blooms}</svg>`;
}

function renderDecor() {
  document.querySelectorAll("[data-flowers]").forEach((node) => {
    node.innerHTML = flowerSVG(node.dataset.flowers);
  });
  const petals = document.querySelector("#petals");
  if (!SITE_CONFIG.VISUALS.showPetals) { petals.hidden = true; return; }
  // Deterministic spread so the page looks the same on every load.
  petals.innerHTML = Array.from({ length: 16 }, (_, i) => {
    const left = (i * 61 + 7) % 100;
    const duration = 13 + ((i * 7) % 11);
    const delay = -((i * 5) % 20);
    const size = 0.7 + ((i * 3) % 6) / 8;
    return `<i class="${i % 3 === 0 ? "petal petal--heart" : "petal"}" style="left:${left}%;animation-duration:${duration}s;animation-delay:${delay}s;font-size:${size}rem"></i>`;
  }).join("");
}

/* ---------- Pages ---------- */

function countdownMarkup() {
  if (!SITE_CONFIG.SHOW_ENGAGEMENT_COUNTDOWN) return "";
  return `
    <div class="live-count" id="engagement-countdown" role="timer" aria-label="Countdown to the planned engagement">
      <span class="live-count__digits">
        <span class="live-count__unit"><b data-count="days">00</b><i>Days</i></span>
        <span class="live-count__sep" aria-hidden="true">:</span>
        <span class="live-count__unit"><b data-count="hours">00</b><i>Hours</i></span>
        <span class="live-count__sep" aria-hidden="true">:</span>
        <span class="live-count__unit"><b data-count="minutes">00</b><i>Mins</i></span>
        <span class="live-count__sep" aria-hidden="true">:</span>
        <span class="live-count__unit"><b data-count="seconds">00</b><i>Secs</i></span>
      </span>
      <span class="live-count__badge" id="countdown-badge" hidden></span>
    </div>`;
}

function renderPage(milestone, index, total) {
  const classes = [
    "page",
    index % 2 ? "page--tilt-right" : "page--tilt-left",
    milestone.featured ? "page--featured" : "",
    milestone.engagement ? "page--engagement" : "",
  ].filter(Boolean).join(" ");
  const alt = `${milestone.date}. ${milestone.title}. ${milestone.story}`;
  const dateFix = Array.isArray(milestone.dateTagFix)
    ? `<span class="date-fix" aria-hidden="true">${milestone.dateTagFix.map(escapeHTML).join("<br />")}</span>`
    : "";
  const next = SITE_CONFIG.MILESTONES[index + 1];
  const cueTarget = next ? `#chapter-${escapeHTML(next.id)}` : "#story-footer";

  return `
    <section class="${classes}" id="chapter-${escapeHTML(milestone.id)}" data-index="${index}" data-mood="${MOODS.includes(milestone.mood) ? milestone.mood : "dusk"}" aria-label="${escapeHTML(`${milestone.date}: ${milestone.title}`)}">
      <div class="page__inner">
        <p class="page__count" aria-hidden="true"><span>Moment</span> ${pad(index + 1)} <em>of ${pad(total)}</em></p>
        <figure class="frame">
          <div class="frame__picture">
            <img src="${escapeHTML(milestone.image)}" alt="${escapeHTML(alt)}" width="1152" height="864" ${index < 2 ? "" : 'loading="lazy"'} decoding="async" />
            ${dateFix}
            ${milestone.engagement ? countdownMarkup() : ""}
          </div>
          <figcaption class="page__caption">
            <span class="page__date">${escapeHTML(milestone.date)}</span>
            <strong>${escapeHTML(milestone.title)}</strong>
            <span class="page__story">${escapeHTML(milestone.story)}</span>
          </figcaption>
        </figure>
        ${milestone.engagement ? '<p class="page__note" id="countdown-status"></p>' : ""}
        <a class="scroll-cue" href="${cueTarget}" aria-label="Scroll to the next moment"><i aria-hidden="true"></i></a>
      </div>
    </section>`;
}

function renderStory() {
  const milestones = SITE_CONFIG.MILESTONES;
  chaptersRoot.innerHTML = milestones.map((m, i) => renderPage(m, i, milestones.length)).join("");
  railList.innerHTML = milestones.map((m) => `
    <li><a href="#chapter-${escapeHTML(m.id)}"><span class="rail__dot" aria-hidden="true"></span><span class="rail__label">${escapeHTML(m.navLabel || m.title)}</span></a></li>`).join("");
  pages = Array.from(document.querySelectorAll(".page"));
  railLinks = Array.from(railList.querySelectorAll("a"));
  updateCountdown();
}

/* ---------- Engagement countdown ---------- */

function updateCountdown() {
  const countdown = document.querySelector("#engagement-countdown");
  const badge = document.querySelector("#countdown-badge");
  const statusNode = document.querySelector("#countdown-status");
  const copy = SITE_CONFIG.ENGAGEMENT_COPY;
  const status = SITE_CONFIG.ENGAGEMENT_STATUS === "completed" ? "completed" : "planned";
  const targetMs = new Date(SITE_CONFIG.ENGAGEMENT_TARGET_ISO).getTime();
  const targetDate = SITE_CONFIG.ENGAGEMENT_TARGET_ISO.slice(0, 10);
  const now = new Date();
  const indiaToday = indiaDateFormatter.format(now);

  if (!Number.isFinite(targetMs) || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
    if (countdown) countdown.hidden = true;
    if (statusNode) statusNode.textContent = "Please check the engagement target date in the site configuration.";
    return;
  }

  let note = copy.plannedNote;
  let badgeText = "";

  if (status === "completed") {
    note = copy.completedNote;
    badgeText = copy.completedBadge;
  } else if (indiaToday > targetDate) {
    note = copy.afterDateNote;
    badgeText = copy.afterDateBadge;
  } else if (indiaToday === targetDate || now.getTime() >= targetMs) {
    // Also covers a custom target time earlier today: stay on the warm
    // same-day state instead of counting into negative numbers.
    note = copy.todayNote;
    badgeText = copy.todayBadge;
  } else if (countdown) {
    const totalSeconds = Math.max(0, Math.floor((targetMs - now.getTime()) / 1000));
    const values = {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    };
    Object.entries(values).forEach(([unit, value]) => {
      const node = countdown.querySelector(`[data-count="${unit}"]`);
      const text = pad(value);
      if (node.textContent === text) return;
      node.textContent = text;
      // Restart the little flip so every change is visible.
      node.classList.remove("is-ticking");
      void node.offsetWidth;
      node.classList.add("is-ticking");
    });
  }

  if (countdown) {
    countdown.classList.toggle("is-badge", Boolean(badgeText));
    badge.hidden = !badgeText;
    badge.textContent = badgeText;
  }
  if (statusNode) statusNode.textContent = note;
}

/* ---------- Scroll behaviour ---------- */

function setUpRevealObserver() {
  if (revealObserver) revealObserver.disconnect();
  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    pages.forEach((page) => page.classList.add("is-visible"));
    return;
  }
  // A page stays hidden until a good part of it has been scrolled into view.
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  pages.forEach((page) => revealObserver.observe(page));
}

function updateScrollUI() {
  scrollFrame = null;
  const viewportMiddle = window.innerHeight / 2;
  let current = -1;
  if (!story.hidden) {
    pages.forEach((page, index) => {
      if (page.getBoundingClientRect().top <= viewportMiddle) current = index;
    });
  }

  body.classList.toggle("is-reading", current >= 0);

  if (current === activeIndex) return;
  activeIndex = current;
  body.dataset.mood = current >= 0 ? pages[current].dataset.mood : "dusk";
  railLinks.forEach((link, index) => {
    link.classList.toggle("is-active", index === current);
    link.classList.toggle("is-past", index < current);
    if (index === current) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  });
}

function requestScrollUpdate() {
  if (scrollFrame === null) scrollFrame = window.requestAnimationFrame(updateScrollUI);
}

function scrollBehaviour() {
  return reducedMotion.matches ? "auto" : "smooth";
}

/* ---------- The "Yes" button that can never be pressed ---------- */

const shyButton = document.querySelector('[data-answer="yes"]');
const boldButton = document.querySelector('[data-answer="definitely"]');
const footnote = document.querySelector("#opening-footnote");
let teaseCount = 0;

function overlaps(a, b, gap = 12) {
  return a.left < b.right + gap && a.right > b.left - gap && a.top < b.bottom + gap && a.bottom > b.top - gap;
}

function dodge(pointerX, pointerY) {
  const lines = SITE_CONFIG.opening.teaseLines || [];
  if (lines.length) footnote.textContent = lines[Math.min(teaseCount, lines.length - 1)];
  teaseCount += 1;
  footnote.classList.add("is-teasing");

  // Where the button sits when it has not been moved at all.
  const now = shyButton.getBoundingClientRect();
  const dx = parseFloat(shyButton.style.getPropertyValue("--dx")) || 0;
  const dy = parseFloat(shyButton.style.getPropertyValue("--dy")) || 0;
  const home = { left: now.left - dx, top: now.top - dy, width: now.width, height: now.height };
  const bold = boldButton.getBoundingClientRect();
  const margin = 14;
  const minX = margin - home.left;
  const maxX = window.innerWidth - margin - home.width - home.left;
  const minY = margin - home.top;
  const maxY = window.innerHeight - margin - home.height - home.top;
  const reach = Math.min(260, window.innerWidth * 0.45);
  const px = pointerX ?? now.left + now.width / 2;
  const py = pointerY ?? now.top + now.height / 2;

  let best = { x: dx, y: dy };
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const x = Math.min(maxX, Math.max(minX, (Math.random() * 2 - 1) * reach));
    const y = Math.min(maxY, Math.max(minY, (Math.random() * 2 - 1) * reach * 0.8));
    const spot = { left: home.left + x, top: home.top + y, right: home.left + x + home.width, bottom: home.top + y + home.height };
    const farFromPointer = Math.hypot(spot.left + home.width / 2 - px, spot.top + home.height / 2 - py) > 120;
    best = { x, y };
    if (farFromPointer && !overlaps(spot, bold)) break;
  }

  shyButton.style.setProperty("--dx", `${best.x}px`);
  shyButton.style.setProperty("--dy", `${best.y}px`);
  shyButton.style.setProperty("--rot", `${(Math.random() * 2 - 1) * 14}deg`);
  // The more she tries, the smaller "Yes" gets and the bigger the right answer grows.
  shyButton.style.setProperty("--shrink", String(Math.max(0.62, 1 - teaseCount * 0.06)));
  boldButton.style.setProperty("--grow", String(Math.min(1.22, 1 + teaseCount * 0.04)));
}

function resetTease() {
  teaseCount = 0;
  ["--dx", "--dy", "--rot", "--shrink"].forEach((name) => shyButton.style.removeProperty(name));
  boldButton.style.removeProperty("--grow");
  footnote.textContent = SITE_CONFIG.opening.footnote;
  footnote.classList.remove("is-teasing");
}

function setUpTease() {
  shyButton.setAttribute("aria-disabled", "true");
  // Mouse: it slips away as the pointer arrives. Touch: it jumps when tapped.
  shyButton.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") dodge(event.clientX, event.clientY);
  });
  shyButton.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    dodge(event.clientX, event.clientY);
  });
  // Keyboard (or anything that still manages a click) only gets teased.
  shyButton.addEventListener("click", (event) => {
    event.preventDefault();
    if (event.detail === 0) dodge();
  });
}

function startStory() {
  if (story.hidden) {
    story.hidden = false;
    body.classList.remove("is-locked");
    setUpRevealObserver();
    updateCountdown();
    if (countdownInterval) window.clearInterval(countdownInterval);
    countdownInterval = window.setInterval(updateCountdown, 1000);
  }
  pages[0]?.scrollIntoView({ behavior: scrollBehaviour(), block: "start" });
  requestScrollUpdate();
}

function replayStory() {
  // Hide the pages again only once we are back at the top, so each one
  // re-appears on the way down.
  const reset = () => {
    pages.forEach((page) => page.classList.remove("is-visible"));
    setUpRevealObserver();
    resetTease();
    boldButton.focus({ preventScroll: true });
  };
  if (window.scrollY < 10) { reset(); return; }
  const onScroll = () => {
    if (window.scrollY >= 10) return;
    window.removeEventListener("scroll", onScroll);
    reset();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.scrollTo({ top: 0, behavior: scrollBehaviour() });
}

function initialiseCopy() {
  const { opening, closing } = SITE_CONFIG;
  document.title = SITE_CONFIG.siteTitle;
  document.querySelector("#opening-title").textContent = opening.title;
  document.querySelector("#opening-tagline").textContent = opening.tagline;
  document.querySelector("#opening-lead").textContent = opening.cardLead;
  document.querySelector("#opening-question").textContent = opening.question;
  document.querySelector("#opening-footnote").textContent = opening.footnote;
  document.querySelector('[data-answer="yes"]').textContent = `${opening.yesLabel} ♡`;
  document.querySelector('[data-answer="definitely"]').textContent = `${opening.definitelyYesLabel} ♡`;
  document.querySelector("#opening-mascot").src = SITE_CONFIG.CHARACTERS.coupleSrc;
  document.querySelector("#footer-mascot").src = SITE_CONFIG.CHARACTERS.coupleSrc;
  document.querySelector("#footer-eyebrow").textContent = closing.eyebrow;
  document.querySelector("#footer-title").textContent = closing.title;
  document.querySelector("#footer-copy").textContent = closing.copy;
  document.querySelector("#footer-signoff").textContent = closing.signoff;
  document.querySelector("#replay-label").textContent = closing.replayLabel;
}

initialiseCopy();
renderDecor();
renderStory();
updateScrollUI();

boldButton.addEventListener("click", startStory);
setUpTease();
replayButton.addEventListener("click", replayStory);
// Before the answer, the story is still closed: links into it open it first.
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#chapter-"], a[href="#story"]');
  if (!link || !story.hidden) return;
  event.preventDefault();
  startStory();
});
window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", requestScrollUpdate, { passive: true });
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateCountdown();
});
reducedMotion.addEventListener?.("change", () => {
  if (!story.hidden) setUpRevealObserver();
});
