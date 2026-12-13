const DEFAULT_DISTRACT = [
  "youtube.com", "instagram.com", "tiktok.com", "reddit.com",
  "twitter.com", "x.com", "facebook.com", "netflix.com",
  "twitch.tv", "web.whatsapp.com", "discord.com", "pinterest.com"
];

const GROUP_RULES = [
  { name: "Coding", color: "green", match: ["github.com", "stackoverflow.com", "localhost", "colab.research", "leetcode.com", "codepen.io", "replit.com", "developer.mozilla.org"] },
  { name: "Docs & Notes", color: "blue", match: ["docs.google.com", "notion.so", "drive.google.com", "overleaf.com", "classroom.google.com", "canvas", "pdf"] },
  { name: "Research", color: "cyan", match: ["scholar.google.com", "wikipedia.org", "arxiv.org", "medium.com", "coursera.org", "khanacademy.org", "chatgpt.com", "gemini.google.com"] },
];

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getHost(url = "") {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function isDistractingHost(host, customBlocked = [], whitelisted = []) {
  if (!host) return false;
  if (whitelisted.some((w) => host === w || host.endsWith("." + w))) return false;
  return [...DEFAULT_DISTRACT, ...customBlocked].some((d) => host === d || host.endsWith("." + d));
}

function note(msg) {
  $("feedback").textContent = msg;
  setTimeout(() => { if ($("feedback").textContent === msg) $("feedback").textContent = ""; }, 2600);
}

let shieldTick = null;

function activeBlockedList(d) {
  const combined = [...new Set([...DEFAULT_DISTRACT, ...d.customBlocked])];
  return combined.filter((site) => !d.whitelisted.includes(site));
}

async function getStore() {
  const d = await chrome.storage.local.get({
    shelf: [],
    lastLoad: 15,
    customBlocked: [],
    whitelisted: [],
    focusEndTime: 0,
    stats: { date: todayKey(), parked: 0, focusMin: 0 },
  });
  if (d.stats.date !== todayKey()) d.stats = { date: todayKey(), parked: 0, focusMin: 0 };
  return d;
}

function updateShieldUI(focusEndTime) {
  const bar = $("shield-bar");
  const btn = $("shield-toggle");
  const timeEl = $("shield-time");
  const subEl = $("shield-sub");
  const leftMs = focusEndTime - Date.now();

  if (leftMs > 0) {
    const sec = Math.ceil(leftMs / 1000);
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    bar.classList.add("active");
    timeEl.textContent = `${m}:${s}`;
    subEl.textContent = "Shield ON · auto-parking distractions";
    btn.textContent = "Stop Shield";
  } else {
    bar.classList.remove("active");
    timeEl.textContent = "25:00";
    subEl.textContent = "Auto-parks distractions when ON";
    btn.textContent = "Start Shield";
  }
}

async function render() {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const d = await getStore();

  $("tab-count").textContent = `${tabs.length} tabs`;
  const loadEl = $("load-val");
  loadEl.textContent = `${d.lastLoad}%`;
  loadEl.classList.toggle("high", d.lastLoad >= 65);
  $("status-text").textContent =
    d.lastLoad >= 75 ? "Tab Spiral — Take a Breath" :
    d.lastLoad >= 65 ? "Tab Spiral Detected" :
    d.lastLoad >= 40 ? "Getting Cluttered" : "Calm & Focused";

  $("breath-btn").classList.toggle("urgent", d.lastLoad >= 75);

  // Blocked sites count + tags
  const blocked = activeBlockedList(d);
  $("sites-btn").textContent = `Blocked Sites (${blocked.length})`;
  $("site-tags").innerHTML = blocked.length
    ? blocked.map((site) => `<span class="site-tag">${esc(site)}<button type="button" data-unblock="${esc(site)}" title="Remove">×</button></span>`).join("")
    : `<span class="muted">No blocked sites yet.</span>`;

  // Shield timer
  updateShieldUI(d.focusEndTime);
  clearInterval(shieldTick);
  if (d.focusEndTime > Date.now()) {
    shieldTick = setInterval(() => updateShieldUI(d.focusEndTime), 1000);
  }

  // Later Shelf
  $("shelf-count").textContent = String(d.shelf.length);
  $("restore-all").hidden = d.shelf.length === 0;
  $("shelf").innerHTML = d.shelf.length
    ? d.shelf.map((t, i) => `
        <div class="item">
          <span title="${esc(t.title)}">${esc(t.title)}</span>
          <button class="mini" data-idx="${i}" type="button">Open</button>
        </div>`).join("")
    : `<div class="muted" style="text-align:center;padding:12px 0;">No parked tabs yet.</div>`;

  // Daily stats
  $("stat-parked").textContent = String(d.stats.parked || 0);
  $("stat-focus").textContent = `${d.stats.focusMin || 0}m`;
}

// 1. Calm My Browser
$("calm-btn").addEventListener("click", async () => {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const d = await getStore();
  const distract = tabs.filter((t) => isDistractingHost(getHost(t.url), d.customBlocked, d.whitelisted));
  if (!distract.length) return note("No distracting tabs open!");

  // Keep at least 1 tab open in Chrome
  const toClose = distract.length === tabs.length ? distract.slice(1) : distract;
  if (!toClose.length) return note("Keep at least one tab open.");

  const parked = toClose.map((t) => ({ title: t.title || getHost(t.url), url: t.url }));
  const merged = [...parked, ...d.shelf.filter((s) => !parked.some((p) => p.url === s.url))].slice(0, 60);
  d.stats.parked += parked.length;

  await chrome.storage.local.set({ shelf: merged, switches: [], stats: d.stats });
  await chrome.tabs.remove(toClose.map((t) => t.id));
  chrome.runtime.sendMessage({ type: "REFRESH_BADGE" }).catch(() => {});
  note(`Parked ${parked.length} tab${parked.length > 1 ? "s" : ""} safely`);
  render();
});

// 2. Auto-Shield Focus Timer (25 min)
$("shield-toggle").addEventListener("click", async () => {
  const d = await getStore();
  const turningOn = d.focusEndTime <= Date.now();
  const focusEndTime = turningOn ? Date.now() + 25 * 60 * 1000 : 0;
  await chrome.storage.local.set({ focusEndTime });
  chrome.runtime.sendMessage({ type: "REFRESH_BADGE" }).catch(() => {});
  note(turningOn ? "Focus Shield ON for 25 min" : "Focus Shield stopped");
  render();
});

// 3. Smart Chrome Tab Groups
$("group-btn").addEventListener("click", async () => {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const d = await getStore();
  const studyTabs = tabs.filter((t) =>
    t.url?.startsWith("http") && !isDistractingHost(getHost(t.url), d.customBlocked, d.whitelisted)
  );
  if (studyTabs.length < 2) return note("Open 2+ study tabs to group.");

  const buckets = { Coding: [], "Docs & Notes": [], Research: [], Study: [] };
  for (const t of studyTabs) {
    const low = (t.url || "").toLowerCase();
    const rule = GROUP_RULES.find((r) => r.match.some((m) => low.includes(m)));
    buckets[rule ? rule.name : "Study"].push(t.id);
  }

  let grouped = 0;
  const colors = { Coding: "green", "Docs & Notes": "blue", Research: "cyan", Study: "grey" };
  for (const [name, ids] of Object.entries(buckets)) {
    if (!ids.length) continue;
    try {
      const groupId = await chrome.tabs.group({ tabIds: ids });
      await chrome.tabGroups.update(groupId, { title: name, color: colors[name] });
      grouped += ids.length;
    } catch {}
  }
  note(grouped ? `Grouped ${grouped} study tabs!` : "Could not group tabs.");
});

// 4. Manage Custom Blocked Sites
$("sites-btn").addEventListener("click", () => {
  $("sites-box").hidden = !$("sites-box").hidden;
  if (!$("sites-box").hidden) $("site-input").focus();
});
$("sites-close").addEventListener("click", () => { $("sites-box").hidden = true; });

$("sites-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const raw = $("site-input").value.trim().toLowerCase();
  if (!raw) return;
  const host = getHost(raw.startsWith("http") ? raw : "https://" + raw);
  if (!host || !host.includes(".")) return note("Enter a valid domain (e.g. netflix.com)");

  const d = await getStore();
  d.whitelisted = d.whitelisted.filter((x) => x !== host);
  if (!DEFAULT_DISTRACT.includes(host) && !d.customBlocked.includes(host)) {
    d.customBlocked.push(host);
  }
  await chrome.storage.local.set({ customBlocked: d.customBlocked, whitelisted: d.whitelisted });
  $("site-input").value = "";
  chrome.runtime.sendMessage({ type: "REFRESH_BADGE" }).catch(() => {});
  note(`Added ${host} to Blocked Sites`);
  render();
});

$("site-tags").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-unblock]");
  if (!btn) return;
  const site = btn.dataset.unblock;
  const d = await getStore();
  d.customBlocked = d.customBlocked.filter((x) => x !== site);
  if (DEFAULT_DISTRACT.includes(site) && !d.whitelisted.includes(site)) {
    d.whitelisted.push(site);
  }
  await chrome.storage.local.set({ customBlocked: d.customBlocked, whitelisted: d.whitelisted });
  chrome.runtime.sendMessage({ type: "REFRESH_BADGE" }).catch(() => {});
  note(`Removed ${site}`);
  render();
});

// 5. 15-Second Reset Breath
let breathTimers = [];
function stopBreath() {
  breathTimers.forEach(clearTimeout);
  breathTimers = [];
  $("breath-box").hidden = true;
  $("breath-circle").classList.remove("expand");
}

$("breath-btn").addEventListener("click", () => {
  if (!$("breath-box").hidden) return stopBreath();
  $("breath-box").hidden = false;
  const circle = $("breath-circle");
  const cue = $("breath-cue");

  circle.classList.remove("expand");
  circle.textContent = "Inhale";
  cue.textContent = "Breathe in slowly (4s)…";
  breathTimers.push(setTimeout(() => circle.classList.add("expand"), 60));
  breathTimers.push(setTimeout(() => { circle.textContent = "Hold"; cue.textContent = "Hold gently (4s)…"; }, 4100));
  breathTimers.push(setTimeout(() => {
    circle.classList.remove("expand");
    circle.textContent = "Exhale";
    cue.textContent = "Breathe out slowly (5s)…";
  }, 8100));
  breathTimers.push(setTimeout(() => {
    circle.textContent = "Calm ✓";
    cue.textContent = "Nice reset — ready to focus.";
  }, 13200));
});
$("breath-close").addEventListener("click", stopBreath);

// Later Shelf Restore
$("restore-all").addEventListener("click", async () => {
  const d = await getStore();
  for (const t of d.shelf) await chrome.tabs.create({ url: t.url, active: false });
  await chrome.storage.local.set({ shelf: [] });
  chrome.runtime.sendMessage({ type: "REFRESH_BADGE" }).catch(() => {});
  note(`Restored ${d.shelf.length} tabs`);
  render();
});

$("shelf").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-idx]");
  if (!btn) return;
  const idx = Number(btn.dataset.idx);
  const d = await getStore();
  const [tab] = d.shelf.splice(idx, 1);
  if (tab) {
    await chrome.tabs.create({ url: tab.url });
    await chrome.storage.local.set({ shelf: d.shelf });
    chrome.runtime.sendMessage({ type: "REFRESH_BADGE" }).catch(() => {});
    render();
  }
});

render();
