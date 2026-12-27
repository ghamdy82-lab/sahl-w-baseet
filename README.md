# 🌟 سهل وبسيط — Sahl & Baseet (Educational Tracking & Kids Playground PWA)

**سهل وبسيط (Sahl & Baseet)** is a mobile-first, cloud-synced Progressive Web App (PWA) designed for early-childhood & primary educators to manage lessons, homework submissions, printable worksheets, interactive kids' games, and parent communication — all with full white-label branding directly from the admin panel.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Try%20Now-0EA5E9?style=for-the-badge)](https://sahl-w-baseet.web.app/?demo=1)
[![Admin Demo](https://img.shields.io/badge/Admin%20Panel-Demo%20(PIN:%201234)-0F172A?style=for-the-badge)](https://sahl-w-baseet.web.app/admin.html?demo=1)

---

## ✨ Key Features

### 👧👦 Parents & Kids Portal (`index.html`)
* **Organized Subject Folders & Collapsible Lessons:** Lessons grouped by subject (Arabic, English, Arabic Math, English Math, Quran, etc.) with expandable cards supporting multiple PDFs, embedded popup YouTube videos, worksheet images, and links.
* **Interactive Kids Playground (`ملعب الأبطال`):** Built-in picture quizzes, tap-to-match games, and a dual-layer dotted-letter **Tracing Whiteboard** where kids write with their finger and submit directly to the teacher.
* **Homework Photo Upload & Honor Board:** Automatic client-side image compression for fast mobile uploads, instant teacher feedback, and live star leaderboards.
* **Optional Child Privacy PIN:** Per-child 4-digit access code toggleable from the admin panel.
* **Installable PWA:** Offline-aware Service Worker, custom app icons, and smart Android/iOS install prompts.

### 👑 Teacher Control Center (`admin.html`)
* **Smart Challenge Bank:** One-click generator for Arabic Letters (`أ – ي`), English Letters (`A – Z`), Arabic Math (`١ – ٢٠`), and English Math (`1 – 20`) with 3/5/7 question counts, plus custom quiz/match/tracing builders.
* **Session Package Counter & Private Notes:** Automatic session tracking per student (`sessionsUsed / packageTotal`) with renewal alerts and private teacher-only notes.
* **One-Click WhatsApp Reports & Auto Certificates:** Generate printable PNG achievement certificates with the platform logo & student photo, plus formatted weekly WhatsApp progress reports and instant parent nudges.
* **Full White-Label Branding:** Customize platform name, slogan, logo, colors, subjects, weekly tips, and visibility toggles live without touching code.
* **Instant Telegram Alerts:** Real-time alerts via Cloudflare Worker when a new student registers, submits homework, or finishes an interactive challenge.
* **Isolated Demo Mode (`?demo=1`):** Showcase mode backed by session storage so prospective clients can test every feature freely without affecting live Firebase data.

---

## 🛠️ Tech Stack
* **Frontend:** HTML5, Tailwind CSS, Vanilla JavaScript (Modular ES architecture), HTML5 Canvas (Whiteboard & Certificate Generator), Web Audio API
* **Backend & Cloud:** Firebase Firestore, Firebase Hosting (Multi-Site), Cloudflare Workers (Telegram Alert Proxy)
* **PWA:** Web App Manifest, Service Worker caching

---

## 🚀 Try the Interactive Demo
* **Parents & Kids View:** [`https://sahl-w-baseet.web.app/?demo=1`](https://sahl-w-baseet.web.app/?demo=1)
* **Teacher Admin Panel:** [`https://sahl-w-baseet.web.app/admin.html?demo=1`](https://sahl-w-baseet.web.app/admin.html?demo=1) *(Demo PIN: `1234` or click Quick Demo Login)*

---

## 💻 Built By

**Webify Solutions** *(Web, Apps & UI/UX Solutions)*
[WhatsApp](https://wa.me/201080982618) • [Facebook](https://www.facebook.com/profile.php?id=61596198263613) • [LinkedIn](https://www.linkedin.com/in/taghreed-hamdy-2a02013b9) • [GitHub](https://github.com/ghamdy82-lab)

