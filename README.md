# Motion Detective V2 🕵️‍♂️✨

**Production-ready Chrome Extension for deep frontend analysis.**

Motion Detective goes beyond simple library detection. It analyzes **behaviors**, **configurations**, and **implementations** to give you a complete X-ray of any website's frontend stack.

![Status](https://img.shields.io/badge/Status-Production%20Ready-success)
![Build](https://img.shields.io/badge/Build-Vite%20%2B%20TypeScript-blue)
![Coverage](https://img.shields.io/badge/Categories-15%2B-purple)

---

## 🚀 Key Features

### 🧠 Deep Feature Intelligence
It doesn't just tell you *"GSAP is used"*. It tells you:
- **"GSAP Horizontal Scroll Gallery"** (Pin + Scrub + Snap Detected)
- **"Framer Scale + Fade Animation"** (Inferred from computed styles)
- **"Locomotive Scroll (Horizontal)"** (Direction & Parallax count)

### 🌍 Universal Coverage (15 Categories)
Detects 50+ technologies across the entire modern web stack:
- **Frameworks**: Next.js (App/Pages), React, Vue, Svelte, Angular, Astro, Solid, Qwik
- **Styling**: Tailwind (JIT), CSS-in-JS (Emotion, Styled), MUI, Radix, Shadcn
- **Scroll**: GSAP ScrollTrigger, Locomotive, Lenis, AOS, ScrollMagic
- **Motion**: Framer Motion, Lottie, Rive, Anime.js, Spring Physics
- **3D/WebGL**: Three.js, Spline, Babylon.js, PixiJS, A-Frame
- **CMS**: WordPress, Shopify, Webflow, Wix, Contentful
- **Analytics**: GA4, Segment, Mixpanel, Hotjar, PostHog
- **And more**: Fonts, Icons, State Management, Build Tools

### ⚡ Performance First
- **Zero Lag**: Runs in strictly budgeted time slots (max 16ms/frame).
- **Lightweight**: <70KB production build.
- **Isolated**: Content script and detector run in safe, isolated contexts.

---

## 📦 Installation

Since this is a developer extension, you can install it directly from the source:

### Option A: From Source Code
1. Clone this repo.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the extension:
   ```bash
   npm run build
   ```
   *(This creates a `dist/` folder)*

4. Load in Chrome:
   - Open `chrome://extensions`
   - Enable **Developer mode** (top right)
   - Click **Load unpacked**
   - Select the `dist/` folder

### Option B: Development Mode
To work on the codebase with hot reload:
1. Run the dev script:
   ```bash
   npm run dev
   ```
   *(Note: The popup runs in "Mock Mode" when served locally for UI testing. Real detection requires loading the extension in Chrome.)*

---

## 🛠️ Tech Stack & Architecture

- **Core**: TypeScript + Vanilla JS (for zero-dependency detector)
- **UI**: React + Tailwind CSS
- **Build**: Vite (Optimized for MV3)
- **Manifest**: V3

### Directory Structure
```
src/
├── content/           # Bridge script (Injects detector, relays messages)
├── detector/          # The Brain (Runs in Main World)
│   ├── categories/    # 12+ Detection Modules (Animation, Frameworks, etc.)
│   └── engine/        # Scheduling & Performance Budgeting
├── popup/             # React UI (Displays results)
└── types.ts           # Protocol Definitions
```

---

## 🔍 How It Works

1. **Injection**: When you open the popup, the extension injects a lightweight `detector.js` payload into the webpage's main context.
2. **Scan**: The detector queries global variables (`window.gsap`, `window.__NEXT_DATA__`) and inspects DOM attributes (`data-scroll`, computed styles).
3. **Inference**: It combines multiple signals to infer complex behaviors (e.g., "This isn't just a div, it's a Framer Motion layout animation").
4. **Report**: Results are sent back to the popup, grouped by category.

---

## 🤝 Contributing

1. **Add a new Detector**: Create a class in `src/detector/categories/` extending `BaseDetector`.
2. **Register it**: Add it to `src/detector/index.ts`.
3. **Update Types**: Add your new `BehaviorType` to `src/types.ts`.

---

**Motion Detective V2** — *See the web differently.*
