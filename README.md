# 🌿 TabCalm — Real-Time Focus & Tab Chaos Shield for Students

We built and launched **TabCalm**, a privacy-first Chrome Extension (Manifest V3) and web portal that protects students from browser tab overload, rapid tab-switching spirals, and study burnout. Built by **Team TabCalm** for **Ryze Hacks 2026** (*Student Wellbeing and Productivity*, Submission ID: `RYZE-5VA393`), TabCalm monitors real-time cognitive load directly inside Chrome, parks distracting tabs onto a calm **Later Shelf** in one click, auto-groups study tabs, and guides quick stress-reset breathing — **running 100% locally in the browser with zero external APIs, zero accounts, and zero data leaving the student's device.**

---

## 👥 How Our Team Divided the Work

**Team Leader — Web Portal, Packaging & Deployment Lead ([Shazeen Amjad](https://github.com/shazeenamjad45-beep)):**
**Core Responsibilities:** Architected the web portal and designed the Executive Navy & Mint (`#FAFDFC` / `#ECFDF5` / `#0F172A` / `#059669`) zero-scroll 2-page interface. Built the clean landing Dashboard with core capability cards, the interactive **Installation & Setup Guide** page with one-click ZIP package delivery (`TabCalm-v1.0.0.zip`), dyslexia-friendly typography toggle (`Lexend`), repository management, and **Vercel** cloud deployment (`README.md`, `package.json`, `server.js`, `public/index.html`, `public/styles.css`, `public/app.js`, `public/TabCalm-v1.0.0.zip`).

**Core Extension Engine & Background Service Lead ([Muhammad Rumman Zafar](https://github.com/rummanch964-ux)):**
**Core Responsibilities:** Engineered the **Chrome Manifest V3** extension configuration and background service worker. Built the real-time **Cognitive Load Engine** tracking open tab count, distracting domains, and 60-second tab-switching velocity with live toolbar badge updates (`ON` / `0–100`). Implemented the **Auto-Shield Focus Mode** using `chrome.alarms` and real-time tab listeners (`tabs.onCreated` / `tabs.onUpdated`) to automatically catch and shelve distractions during 25-minute sprints, daily focus tracking, and custom Emerald & Navy PNG extension icons (`extension/manifest.json`, `extension/background.js`, `extension/icons/icon16.png`, `extension/icons/icon48.png`, `extension/icons/icon128.png`).

**Extension Popup UI, Wellbeing & Tab Organization Lead ([Fiza Amjad](https://github.com/FizaAmjad45)):**
**Core Responsibilities:** Designed and built the interactive Chrome toolbar popup UI in the Executive Navy & Mint design system. Implemented the **1-Click Calm My Browser** action, the persistent **Later Shelf** with single-tab **Open** and **Restore All** controls, **1-Click Smart Chrome Tab Groups** (`chrome.tabs.group` + `chrome.tabGroups.update` for *Coding*, *Docs & Notes*, *Research*, and *Study*), the **Custom Blocked Sites Manager** (add/remove any domain), the **15-Second Reset Breath** guided calming circle for high-load tab spirals, and the daily focus summary footer (`extension/popup.html`, `extension/popup.js`).

---

## 🚀 Key Features & How It Works

* **Real-Time Brain Load Score (Live Toolbar Badge):** Continuously evaluates open tabs, distracting sites, and rapid tab-switching velocity over a rolling 60-second window, surfacing a live 0–100% cognitive load score directly on your Chrome toolbar.
* **1-Click Calm My Browser & Later Shelf:** Instantly closes distracting tabs (such as YouTube, Instagram, Reddit, X, WhatsApp, and Netflix) and saves every link safely on your **Later Shelf** — so students return to deep study with zero lost tabs and 1-click **Open** or **Restore All**.
* **Auto-Shield 25-Minute Focus Mode:** Activates a background focus sprint (`chrome.alarms`). If a student impulsively opens a blocked site during the sprint, TabCalm automatically parks it onto the Later Shelf before it breaks concentration.
* **Custom Blocked Sites Manager:** Students have full control to add any distracting domain (e.g., `chess.com`, `linkedin.com`, `netflix.com`) or remove default sites (such as allowing `youtube.com` when watching recorded lectures).
* **1-Click Smart Chrome Tab Groups:** Uses Chrome's native `tabGroups` API to automatically organize remaining study tabs into clean, color-coded browser groups (*Coding*, *Docs & Notes*, *Research*, and *Study*).
* **15-Second Reset Breath & Daily Stats:** When Brain Load hits 75%+ (*Tab Spiral*), TabCalm highlights a guided **15-Second Calm Reset** (*Inhale → Hold → Exhale*) inside the popup, alongside a daily counter tracking tabs parked and calm focus minutes.

---

## 🛠️ Tech Stack & Architecture

| Component | Technology |
| :--- | :--- |
| **Browser Extension** | Chrome Extension Manifest V3 (`tabs`, `tabGroups`, `storage`, `alarms`) |
| **Frontend UI** | Vanilla HTML5, CSS3 (Executive Navy & Mint), JavaScript (ES6+) |
| **Deployment** | Vercel (static web portal + direct ZIP package delivery) |
| **Accessibility** | Lexend dyslexia-friendly font toggle, keyboard focus rings, high-contrast surfaces |
| **Privacy** | 100% local execution via `chrome.storage.local` — zero external servers or tracking |

---

## 💻 How to Install the Chrome Extension

1. Visit our live Vercel web portal and click **Get Started → Download Extension Package (`TabCalm-v1.0.0.zip`)**, then extract the folder.
2. Open `chrome://extensions/` in Chrome and enable **Developer mode** (top right).
3. Click **Load unpacked** and select the extracted folder.
4. Pin **TabCalm** to your Chrome toolbar and click it to start your focus session.

---

## 🎯 Final Outcome

A fast, lightweight, and genuinely useful browser focus shield that helps students beat tab chaos, protect their attention, and avoid study burnout — running **100% privately inside Chrome** with zero external dependencies.

🌐 **Visit our live web portal:** *https://tabcalm-public.vercel.app/#extension*  
🏆 **Ryze Hacks 2026 Submission ID:** `RYZE-5VA393`
