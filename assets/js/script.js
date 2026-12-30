const lightTheme = document.getElementById("light-theme");
const darkTheme = document.getElementById("dark-theme");
const themeToggle = document.getElementById("theme-toggle");
const languageToggle = document.getElementById("language-toggle");
const header = document.querySelector("header");
const navigation = document.querySelector("nav");
const nameHeading = document.querySelector("h1");
const brand = document.querySelector(".brand");
const favicon = document.querySelector('link[rel="icon"]');
const profile = document.querySelector(".profile");
const video = profile.querySelector("video");
const photo = profile.dataset.photo;
const portrait = video || new Image();

if (video) {
  video.addEventListener("error", () => video.remove());
  if (video.error) {
    video.remove();
  }
  video.muted = true;
  video.autoplay = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!video.autoplay) {
    video.pause();
  }

  function togglePlayback() {
    if (video.paused) {
      video.play().catch(() => video.pause());
    } else {
      video.pause();
    }
  }

  video.addEventListener("click", () => {
    if (video.paused) {
      togglePlayback();
    }
  });
  video.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      togglePlayback();
    }
  });
} else if (photo) {
  portrait.addEventListener("load", () => profile.prepend(portrait), { once: true });
  portrait.src = photo;
}

const translations = Array.from(document.querySelectorAll("[data-en]"), (element) => ({
  element,
  ru: element.textContent.trim(),
  en: element.dataset.en,
}));

const localizedLinks = Array.from(document.querySelectorAll("a[data-en-href]"), (link) => {
  const ru = link.getAttribute("href");
  return { link, ru, en: link.dataset.enHref.trim() || ru };
});

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Переключатели работают и при отключённом хранилище браузера.
  }
}

themeToggle.checked = readPreference("theme") === "dark";
languageToggle.checked = readPreference("language") === "en";

function updateFavicon() {
  const style = getComputedStyle(brand);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  const radius = parseFloat(style.borderTopLeftRadius) / parseFloat(style.width) * canvas.width;
  context.fillStyle = style.backgroundColor;
  context.roundRect(0, 0, canvas.width, canvas.height, radius);
  context.fill();
  context.fillStyle = style.color;
  context.font = `bold 64px ${style.fontFamily}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(brand.textContent, 64, 68);
  favicon.href = canvas.toDataURL("image/png");
}

function updateTheme() {
  const dark = themeToggle.checked;
  lightTheme.media = dark ? "not all" : "all";
  darkTheme.media = dark ? "all" : "not all";
  updateFavicon();
}

function updateLanguage() {
  const language = languageToggle.checked ? "en" : "ru";
  document.documentElement.lang = language;
  for (const translation of translations) {
    translation.element.textContent = translation[language];
  }
  for (const entry of localizedLinks) {
    entry.link.setAttribute("href", entry[language]);
  }
  document.title = `${nameHeading.textContent} | Backend Developer`;
  if (!video) {
    portrait.alt = nameHeading.textContent;
  }
  navigation.setAttribute("aria-label", language === "en" ? "Navigation" : "Навигация");
  themeToggle.setAttribute("aria-label", language === "en" ? "Dark theme" : "Тёмная тема");
  languageToggle.setAttribute("aria-label", language === "en" ? "English language" : "Английский язык");
}

lightTheme.addEventListener("load", updateFavicon);
darkTheme.addEventListener("load", updateFavicon);

themeToggle.addEventListener("change", () => {
  updateTheme();
  savePreference("theme", themeToggle.checked ? "dark" : "light");
});

languageToggle.addEventListener("change", () => {
  updateLanguage();
  savePreference("language", document.documentElement.lang);
});

updateTheme();
updateLanguage();
document.querySelector(".page-controls").hidden = false;

// Высота шапки меняется при переносе ссылок и появлении гирлянды.
const headerObserver = new ResizeObserver(() => {
  document.documentElement.style.setProperty("--header-height", `${header.offsetHeight}px`);
});
headerObserver.observe(header);

const snow = document.querySelector(".snow");
const treeTiers = document.querySelectorAll(".tree-tier");
const year = document.getElementById("year");
let midnightTimer;

function decorateTree() {
  treeTiers.forEach((tier, index) => {
    const count = 9 - index * 2;
    for (let i = 0; i < count; i++) {
      const bulb = document.createElement("span");
      const position = i / (count - 1);
      bulb.style.left = `${18 + position * 64}%`;
      // Лампочки повторяют нижнюю половину эллипса провода.
      bulb.style.top = `${60 + 10 * Math.sqrt(1 - (2 * position - 1) ** 2)}%`;
      bulb.style.animationDelay = `${-0.25 * (i + index)}s`;
      tier.append(bulb);
    }
  });
}

function createSnow() {
  const flakeCount = Math.min(64, Math.ceil(window.innerWidth / 24));
  for (let i = 0; i < flakeCount; i++) {
    const flake = document.createElement("span");
    const duration = 12 + Math.random() * 14;
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.setProperty("--size", `${2 + Math.random() * 3}px`);
    flake.style.setProperty("--opacity", 0.4 + Math.random() * 0.45);
    flake.style.setProperty("--duration", `${duration}s`);
    flake.style.setProperty("--delay", `-${Math.random() * duration}s`);
    flake.style.setProperty("--drift", `${Math.random() * 70 - 35}px`);
    snow.append(flake);
  }
}

function updateSeason() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const newYear = (month === 12 && day >= 24) || (month === 1 && day <= 9);

  year.textContent = now.getFullYear();
  document.documentElement.classList.toggle("new-year", newYear);
  if (newYear && !snow.childElementCount) {
    createSnow();
    decorateTree();
  }

  const midnight = new Date(now.getFullYear(), now.getMonth(), day + 1);
  clearTimeout(midnightTimer);
  midnightTimer = setTimeout(updateSeason, midnight - now);
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    updateSeason();
  }
});
updateSeason();
