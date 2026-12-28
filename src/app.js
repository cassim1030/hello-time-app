const STORAGE_KEY = "hello-time-app:prefs:v1";

const timeEl = document.getElementById("clock-time");
const periodEl = document.getElementById("clock-period");
const dateEl = document.getElementById("clock-date");
const zoneEl = document.getElementById("meta-zone");
const formatBtn = document.getElementById("format-toggle");
const tzButtons = Array.from(document.querySelectorAll("[data-tz]"));

const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

function loadPrefs() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { tz: "Asia/Taipei", hour12: false };
    const parsed = JSON.parse(raw);
    const allowed = new Set(["Asia/Taipei", "local", "UTC"]);
    return {
      tz: allowed.has(parsed.tz) ? parsed.tz : "Asia/Taipei",
      hour12: Boolean(parsed.hour12),
    };
  } catch {
    return { tz: "Asia/Taipei", hour12: false };
  }
}

function savePrefs(prefs) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage unavailability in strict privacy contexts.
  }
}

const state = loadPrefs();
let timerId = null;

function resolveTimeZone() {
  return state.tz === "local" ? localTimeZone : state.tz;
}

function renderControls() {
  for (const btn of tzButtons) {
    const active = btn.dataset.tz === state.tz;
    btn.setAttribute("aria-pressed", String(active));
  }
  formatBtn.setAttribute("aria-pressed", String(state.hour12));
  formatBtn.textContent = state.hour12 ? "12 小時制" : "24 小時制";
}

function formatOffsetLabel(now, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset",
    }).formatToParts(now);
    const offset = parts.find((p) => p.type === "timeZoneName")?.value;
    return offset ? `${timeZone} (${offset})` : timeZone;
  } catch {
    return timeZone;
  }
}

function renderClock() {
  const now = new Date();
  const timeZone = resolveTimeZone();

  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: state.hour12,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const parts = timeFormatter.formatToParts(now);
  const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  const second = parts.find((p) => p.type === "second")?.value ?? "00";
  const dayPeriod = parts.find((p) => p.type === "dayPeriod")?.value ?? "";

  timeEl.textContent = `${hour}:${minute}:${second}`;
  timeEl.setAttribute("datetime", now.toISOString());

  if (state.hour12 && dayPeriod) {
    periodEl.textContent = dayPeriod;
    periodEl.hidden = false;
  } else {
    periodEl.textContent = "";
    periodEl.hidden = true;
  }

  const dateFormatter = new Intl.DateTimeFormat("zh-Hant-TW", {
    timeZone,
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  dateEl.textContent = dateFormatter.format(now);
  zoneEl.textContent = formatOffsetLabel(now, timeZone);
}

function scheduleNextTick() {
  if (timerId !== null) {
    window.clearTimeout(timerId);
  }
  const msUntilNextSecond = 1000 - (Date.now() % 1000) + 12;
  timerId = window.setTimeout(() => {
    renderClock();
    scheduleNextTick();
  }, msUntilNextSecond);
}

for (const btn of tzButtons) {
  btn.addEventListener("click", () => {
    state.tz = btn.dataset.tz;
    savePrefs(state);
    renderControls();
    renderClock();
  });
}

formatBtn.addEventListener("click", () => {
  state.hour12 = !state.hour12;
  savePrefs(state);
  renderControls();
  renderClock();
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    renderClock();
    scheduleNextTick();
  }
});

renderControls();
renderClock();
scheduleNextTick();
