# ShopEyes — Voice Commerce Browser Plugin
### Voice-first shopping assistant for blind and low-vision users

---

## What is ShopEyes?

ShopEyes is a Chrome/Firefox browser extension that enables blind and low-vision (BLV) shoppers to browse, search, and purchase cosmetics products entirely by voice — no photos, no switching apps, no dependency on another person.

**Inspired by Be My Eyes**, ShopEyes removes the core constraint: instead of reacting to a photo, it proactively integrates into the shopping page itself, reading product details on demand through voice.

---

## Project Structure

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
    └── index.html             Framer-ready portfolio demo
```

---

## Install Instructions (Chrome)

### Load as Unpacked Extension (Dev Mode)

1. Download or clone this repository
2. Open Chrome → go to `chrome://extensions/`
3. Enable **Developer Mode** (toggle, top-right)
4. Click **"Load unpacked"**
5. Select the `/extension` folder
6. Visit any cosmetics page (Sephora, Ulta, etc.)
7. The ShopEyes widget will appear in the bottom-right corner

### Testing the Demo

Once installed, navigate to any page and the widget auto-activates if cosmetics keywords are detected. For the portfolio demo, open `demo-page/index.html` directly in any browser — no installation required.

---

## Voice Commands (Demo)

| Say this | Response |
|---|---|
| "Describe this red lipstick" | Coral Bliss details (name, price, shade, ingredients) |
| "Show hydrating moisturizer" | Dewdrop Moisturizer description |
| "Find something under $30" | Price-filtered list of 3 products |
| "Add to cart" | Confirms cart action |
| "Go back" | Returns to browsing mode |

---

## Technical Architecture

- **Web Speech API** — `SpeechRecognition` for input, `SpeechSynthesis` for output
- **DOM Parsing** — CSS selectors target `.product-title`, `.price`, `.shade-hex`, `.ingredients`
- **No external APIs** — 100% browser-native, offline-capable
- **WCAG 2.1 AA** — ARIA labels, live regions, keyboard accessible
- **Chrome MV3** — Future-proof manifest format

---

## Framer Integration

To embed the demo in Framer:

1. Upload `demo-page/index.html` as a Framer embed component
2. Or use **Framer's Web Embed** → paste the file URL
3. Set frame size to `1200 × 800` for optimal layout
4. The microphone demo works natively in Chrome-based browsers

---

## 30-Second Demo Script

**[0:00–0:04]** Show cosmetics page. ShopEyes widget appears.
> *"Millions of blind and low-vision shoppers can't independently read product pages. ShopEyes changes that."*

**[0:04–0:10]** User clicks mic. Widget pulses red. Waveform animates.
> *User speaks: "Describe this red lipstick."*

**[0:10–0:20]** Widget turns gold (speaking). TTS reads product.
> *ShopEyes: "Coral Bliss lipstick. $28. Warm peach-orange, hex FF6F61. Satin finish, 8-hour wear. Shea butter and vitamin E. Add to cart?"*

**[0:20–0:26]** User says "Add to cart." Cart updates. ShopEyes confirms.

**[0:26–0:30]** End card: ShopEyes logo + tagline.
> *"Shopping independently is a right, not a privilege."*

---

## Future Roadmap

- [ ] GPT-4 Vision integration for true live page reading
- [ ] Multilingual voice support
- [ ] Firefox Manifest V3 port
- [ ] Shade comparison ("Is this darker than the one I ordered last month?")
- [ ] Integration with NVDA / JAWS screen readers
- [ ] Haptic feedback on mobile browsers

---

*Built as a portfolio project exploring accessibility in e-commerce. Inspired by Be My Eyes.*
