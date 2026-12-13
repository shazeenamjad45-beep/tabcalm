// TabCalm Background Service Worker (Manifest V3)
const DEFAULT_DISTRACT = [
  "youtube.com", "instagram.com", "tiktok.com", "reddit.com",
  "twitter.com", "x.com", "facebook.com", "netflix.com",
  "twitch.tv", "web.whatsapp.com", "discord.com", "pinterest.com"
];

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
  const all = [...DEFAULT_DISTRACT, ...customBlocked];
  return all.some((d) => host === d || host.endsWith("." + d));
}

async function getState() {
  const data = await chrome.storage.local.get({
    switches: [],
    shelf: [],
    customBlocked: [],
    whitelisted: [],
    focusEndTime: 0,
    lastLoad: 15,
    stats: { date: todayKey(), parked: 0, focusMin: 0 },
  });
  if (data.stats.date !== todayKey()) {
    data.stats = { date: todayKey(), parked: 0, focusMin: 0 };
    await chrome.storage.local.set({ stats: data.stats });
  }
  return data;
}

async function updateBadge() {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const data = await getState();
  const cutoff = Date.now() - 60_000;
  const recent = data.switches.filter((t) => t > cutoff);
  const distractCount = tabs.filter((t) =>
    isDistractingHost(getHost(t.url), data.customBlocked, data.whitelisted)
  ).length;

  const load = Math.max(8, Math.min(100, Math.round(10 + tabs.length * 4 + distractCount * 12 + recent.length * 6)));
  await chrome.storage.local.set({ switches: recent, lastLoad: load });

  const shieldOn = data.focusEndTime > Date.now();
  chrome.action.setBadgeText({ text: shieldOn ? "ON" : String(load) });
  chrome.action.setBadgeBackgroundColor({ color: load >= 65 ? "#0F172A" : "#059669" });
}

// Auto-Shield: if Focus Mode is active, automatically park newly opened distracting tabs
async function enforceFocusShield(tabId, url) {
  if (!url || !url.startsWith("http")) return;
  const data = await getState();
  if (data.focusEndTime <= Date.now()) return;

  const host = getHost(url);
  if (!isDistractingHost(host, data.customBlocked, data.whitelisted)) return;

  try {
    const tab = await chrome.tabs.get(tabId);
    const tabs = await chrome.tabs.query({ currentWindow: true });
    // Avoid closing the very last tab in the browser window
    if (tabs.length <= 1) return;

    const item = { title: tab.title || host, url: tab.url };
    const shelf = [item, ...data.shelf.filter((s) => s.url !== item.url)].slice(0, 60);
    data.stats.parked += 1;
    await chrome.storage.local.set({ shelf, stats: data.stats });
    await chrome.tabs.remove(tabId);
    updateBadge();
  } catch {
    // Tab may have already closed
  }
}

// 1-minute alarm ticks focus minutes while Focus Shield is active
chrome.alarms.create("tabcalm_tick", { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== "tabcalm_tick") return;
  const data = await getState();
  if (data.focusEndTime > Date.now()) {
    data.stats.focusMin += 1;
    await chrome.storage.local.set({ stats: data.stats });
  } else if (data.focusEndTime > 0) {
    await chrome.storage.local.set({ focusEndTime: 0 });
  }
  updateBadge();
});

chrome.tabs.onActivated.addListener(async () => {
  const data = await getState();
  data.switches.push(Date.now());
  await chrome.storage.local.set({ switches: data.switches.slice(-30) });
  updateBadge();
});

chrome.tabs.onCreated.addListener((tab) => {
  if (tab.pendingUrl || tab.url) enforceFocusShield(tab.id, tab.pendingUrl || tab.url);
  updateBadge();
});

chrome.tabs.onUpdated.addListener((tabId, info) => {
  if (info.url) {
    enforceFocusShield(tabId, info.url);
    updateBadge();
  }
});

chrome.tabs.onRemoved.addListener(updateBadge);
chrome.runtime.onInstalled.addListener(updateBadge);
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "REFRESH_BADGE") {
    updateBadge().then(() => sendResponse({ ok: true }));
    return true;
  }
});
