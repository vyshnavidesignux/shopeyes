![ShopEyes](https://img.shields.io/badge/ShopEyes-515DEF?style=for-the-badge&logoColor=white)
![WCAG 2.1 AA](https://img.shields.io/badge/WCAG%202.1%20AA-515DEF?style=for-the-badge&logoColor=white)
![Chrome MV3](https://img.shields.io/badge/Chrome%20MV3-131820?style=for-the-badge&logoColor=FAFAF8)
![Web Speech API](https://img.shields.io/badge/Web%20Speech%20API-131820?style=for-the-badge&logoColor=FAFAF8)
![No External APIs](https://img.shields.io/badge/No%20External%20APIs-515DEF?style=for-the-badge&logoColor=white)
![Research Validated](https://img.shields.io/badge/Research%20Validated-F2A623?style=for-the-badge&logoColor=131820)

# ShopEyes — Voice Commerce Browser Plugin
### Voice-first shopping assistant for blind and low-vision users

---

## What is ShopEyes?

ShopEyes is a Chrome browser extension that enables blind and low-vision (BLV) 
shoppers to browse and purchase cosmetics products entirely by voice — no photos, 
no switching apps, no dependency on another person.

Inspired by Be My Eyes, ShopEyes removes the core constraint: instead of reacting 
to a photo, it proactively integrates into the shopping page itself, reading product 
details on demand through voice.

---

## Research basis

ShopEyes is the design output of a Master's Research Project completed at OCAD 
University's Inclusive Design program (April 2025).

The project operates as a two-layer system:

**Layer 1 — The text model**
A five-field structured content standard for accessible e-commerce product 
descriptions. Validated with five BLV participants at OCAD's PAL Lab through 
semi-structured interviews and co-design sessions. All five participants expressed 
satisfaction with plain-language colour descriptions presented in this format.

**Layer 2 — The browser plugin**
A proposed delivery mechanism for the text model. Designed and prototyped as part 
of this project. The plugin has not yet undergone usability testing — that is 
identified as the next phase of validation.

> Full MRP paper: https://openresearch.ocadu.ca/id/eprint/4788

---

## Project structure
```
shopeyes/
├── extension/
│   ├── manifest.json          Chrome MV3 manifest
│   ├── popup.html             Extension popup UI
│   ├── popup.js               Popup interactions
│   ├── content_script.js      Page analysis + voice engine
│   ├── background.js          Service worker
│   └── shopeyes.css           Injected widget styles
└── demo-page/
    └── index.html             Portfolio demo page
```

---

## Install instructions (Chrome)

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer Mode** (toggle, top right)
4. Click **"Load unpacked"**
5. Select the `/extension` folder
6. Navigate to any cosmetics product page
7. The ShopEyes widget will appear automatically

### Testing the demo

Open `demo-page/index.html` directly in Chrome — no installation required.
The microphone demo uses your browser's built-in Web Speech API.

---

## Voice commands

| Say this | Response |
|---|---|
| "Describe this red lipstick" | Coral Bliss — name, price, shade, ingredients |
| "Show hydrating moisturizer" | Dewdrop Moisturizer description |
| "Find something under $30" | Price-filtered product list |
| "Add to cart" | Confirms cart action |
| "Go back" | Returns to browsing mode |

---

## Widget states

| State | Colour | Description |
|---|---|---|
| Idle | #515DEF | Widget loads, mic button ready |
| Listening | #515DEF pulsing | Capturing voice query |
| Speaking | #F2A623 | Reading plain-language description aloud |

---

## Technical architecture

- **Web Speech API** — SpeechRecognition for input, SpeechSynthesis for output
- **DOM parsing** — CSS selectors target .product-title, .price, .shade-hex, .ingredients
- **No external APIs** — 100% browser-native, privacy-first, offline-capable
- **WCAG 2.1 AA** — ARIA labels, live regions, keyboard accessible
- **Chrome MV3** — future-proof manifest format

---

## Future roadmap

- [ ] Usability testing with BLV participants
- [ ] GPT-4 Vision integration for live page reading
- [ ] Multilingual voice support
- [ ] Firefox Manifest V3 port
- [ ] Shade comparison across products
- [ ] Integration with NVDA and JAWS screen readers

---

## Designer

**Vyshnavi Satheesh** — UI/UX Designer, Toronto
Master of Design, Inclusive Design, OCAD University 2025
MRP paper: https://openresearch.ocadu.ca/id/eprint/4788
Portfolio: coming soon
