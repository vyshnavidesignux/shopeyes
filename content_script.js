// content_script.js – ShopEyes Voice Commerce Engine
// Injected into all pages. Detects cosmetics pages, enables voice UI.

(function () {
  'use strict';

  // ─── PRODUCT DATABASE (hardcoded demo) ───────────────────────────────────
  const DEMO_PRODUCTS = {
    'red lipstick': {
      name: 'Coral Bliss Lipstick',
      brand: 'Lumière Beauty',
      price: '$28',
      shade: 'Coral Bliss',
      hex: '#FF6F61',
      hexName: 'warm peach-orange',
      finish: 'satin',
      wearTime: '8-hour',
      ingredients: ['shea butter', 'vitamin E', 'hyaluronic acid'],
      cartAvailable: true,
      description:
        'Coral Bliss lipstick by Lumière Beauty. Price: $28. ' +
        'The shade is a warm peach-orange — that\'s hex color F-F, 6-F, 6-1. ' +
        'It has a satin finish with 8-hour wear. ' +
        'Key ingredients include shea butter, vitamin E, and hyaluronic acid for moisture. ' +
        'This product is available to add to cart.',
    },
    'hydrating moisturizer': {
      name: 'Dewdrop Daily Moisturizer',
      brand: 'Glow Lab',
      price: '$42',
      shade: null,
      hex: null,
      hexName: null,
      finish: null,
      wearTime: null,
      ingredients: ['ceramides', 'niacinamide', 'squalane', 'aloe vera'],
      cartAvailable: true,
      description:
        'Dewdrop Daily Moisturizer by Glow Lab. Price: $42. ' +
        'This is a fragrance-free hydrating moisturizer suitable for all skin types. ' +
        'Key ingredients: ceramides to restore the skin barrier, niacinamide to even tone, ' +
        'squalane for deep hydration, and soothing aloe vera. ' +
        'No shade selection needed. Available to add to cart.',
    },
    'under $30': {
      name: null,
      isFilter: true,
      description:
        'Filtering products under $30. I found 3 options. ' +
        'First: Coral Bliss Lipstick, $28, warm peach-orange. ' +
        'Second: Rose Petal Tinted Balm, $18, sheer berry pink. ' +
        'Third: Matte Berry Liner, $14, deep plum. ' +
        'Say the number of the item you\'d like to hear more about, or say "next" to continue browsing.',
    },
  };

  // ─── STATE ────────────────────────────────────────────────────────────────
  let isListening = false;
  let recognition = null;
  let synth = window.speechSynthesis;
  let shopeyesUI = null;
  let isSpeaking = false;

  // ─── PAGE DETECTION ───────────────────────────────────────────────────────
  function isCosmetics() {
    const signals = [
      document.title,
      document.body.innerText.slice(0, 2000),
      window.location.href,
    ].join(' ').toLowerCase();

    const cosmeticKeywords = [
      'lipstick', 'lip color', 'moisturizer', 'foundation', 'mascara',
      'blush', 'eyeshadow', 'serum', 'skincare', 'cosmetic', 'beauty',
      'makeup', 'concealer', 'primer', 'highlighter', 'bronzer', 'gloss',
    ];

    return cosmeticKeywords.some(k => signals.includes(k));
  }

  // ─── DOM PARSING ──────────────────────────────────────────────────────────
  function parseProductFromPage() {
    const selectors = {
      title: ['.product-title', 'h1.product-name', 'h1[itemprop="name"]', 'h1', '[data-product-title]'],
      price: ['.price', '.product-price', '[itemprop="price"]', '[data-price]', '.Price'],
      hex: ['.shade-hex', '[data-hex]', '[data-color]', '.color-swatch'],
      ingredients: ['.ingredients', '[data-ingredients]', '#ingredients', '.product-ingredients'],
    };

    const get = (list) => {
      for (const sel of list) {
        const el = document.querySelector(sel);
        if (el && el.textContent.trim()) return el.textContent.trim();
      }
      return null;
    };

    return {
      title: get(selectors.title),
      price: get(selectors.price),
      hex: get(selectors.hex),
      ingredients: get(selectors.ingredients),
    };
  }

  // ─── SPEECH SYNTHESIS ────────────────────────────────────────────────────
  function speak(text, onEnd) {
    if (!synth) return;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    utter.pitch = 1.05;
    utter.volume = 1;

    // Prefer a natural-sounding female voice
    const voices = synth.getVoices();
    const preferred = voices.find(v =>
      v.name.includes('Samantha') || v.name.includes('Google UK English Female') ||
      v.name.includes('Karen') || (v.lang.startsWith('en') && v.name.toLowerCase().includes('female'))
    );
    if (preferred) utter.voice = preferred;

    utter.onstart = () => {
      isSpeaking = true;
      updateUIState('speaking');
    };
    utter.onend = () => {
      isSpeaking = false;
      updateUIState('idle');
      if (onEnd) onEnd();
    };
    synth.speak(utter);
  }

  // ─── SPEECH RECOGNITION ──────────────────────────────────────────────────
  function startListening() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      speak('Voice recognition is not supported in this browser. Please try Chrome.');
      return;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      isListening = true;
      updateUIState('listening');
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.toLowerCase().trim();
      isListening = false;
      handleQuery(transcript);
    };

    recognition.onerror = (event) => {
      isListening = false;
      updateUIState('idle');
      if (event.error === 'no-speech') {
        speak('I didn\'t catch that. Tap the button and try again.');
      }
    };

    recognition.onend = () => {
      if (isListening) {
        isListening = false;
        updateUIState('idle');
      }
    };

    recognition.start();
  }

  // ─── QUERY HANDLER ───────────────────────────────────────────────────────
  function handleQuery(query) {
    updateTranscript(query);

    // Match against demo products
    let matched = null;
    for (const key of Object.keys(DEMO_PRODUCTS)) {
      if (query.includes(key) || key.split(' ').some(w => query.includes(w))) {
        matched = DEMO_PRODUCTS[key];
        break;
      }
    }

    // Fallback: Try to read from actual page DOM
    if (!matched) {
      const pageData = parseProductFromPage();
      if (pageData.title) {
        const desc = buildLiveDescription(pageData, query);
        speak(desc);
        return;
      }
      speak(
        'I heard you say: ' + query + '. ' +
        'I couldn\'t find a matching product. Try saying "describe this lipstick", ' +
        '"find something under $30", or "show hydrating options".'
      );
      return;
    }

    speak(matched.description, () => {
      if (matched.cartAvailable) {
        setTimeout(() => {
          speak('Say "add to cart" to purchase, or "go back" to keep browsing.');
        }, 400);
      }
    });
  }

  function buildLiveDescription(data, query) {
    let desc = '';
    if (data.title) desc += data.title + '. ';
    if (data.price) desc += 'Price: ' + data.price + '. ';
    if (data.hex) desc += 'Shade color: ' + data.hex + '. ';
    if (data.ingredients) desc += 'Ingredients: ' + data.ingredients + '. ';
    if (!desc) desc = 'I found a product on this page but could not read the details.';
    return desc;
  }

  // ─── UI INJECTION ─────────────────────────────────────────────────────────
  function injectUI() {
    if (document.getElementById('shopeyes-widget')) return;

    const widget = document.createElement('div');
    widget.id = 'shopeyes-widget';
    widget.setAttribute('role', 'complementary');
    widget.setAttribute('aria-label', 'ShopEyes Voice Assistant');
    widget.innerHTML = `
      <div id="shopeyes-inner">
        <div id="shopeyes-header">
          <div id="shopeyes-logo">
            <div id="shopeyes-eye" aria-hidden="true"></div>
            <span id="shopeyes-brand">ShopEyes</span>
          </div>
          <button id="shopeyes-close" aria-label="Close ShopEyes">✕</button>
        </div>
        <div id="shopeyes-status" aria-live="polite">Ready — tap to speak</div>
        <button id="shopeyes-mic" aria-label="Activate voice search. Say what you're looking for.">
          <svg viewBox="0 0 24 24" fill="white" width="26" height="26">
            <path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4zm-1 17.93V21H9v2h6v-2h-2v-2.07A8.001 8.001 0 0 0 20 11h-2a6 6 0 0 1-12 0H4a8.001 8.001 0 0 0 7 7.93z"/>
          </svg>
        </button>
        <div id="shopeyes-transcript" aria-live="polite" aria-atomic="true"></div>
        <div id="shopeyes-hint">Say: "Describe this lipstick"</div>
      </div>
    `;

    document.body.appendChild(widget);
    shopeyesUI = widget;

    // Events
    document.getElementById('shopeyes-mic').addEventListener('click', () => {
      if (isSpeaking) { synth.cancel(); isSpeaking = false; updateUIState('idle'); return; }
      if (isListening) return;
      speak('Listening. What are you looking for?', () => { startListening(); });
    });

    document.getElementById('shopeyes-close').addEventListener('click', () => {
      widget.classList.add('shopeyes-hidden');
      setTimeout(() => widget.remove(), 300);
    });

    // Announce on load
    setTimeout(() => {
      speak('ShopEyes is active. Tap the microphone button to search by voice.');
    }, 1500);
  }

  function updateUIState(state) {
    const mic = document.getElementById('shopeyes-mic');
    const status = document.getElementById('shopeyes-status');
    if (!mic || !status) return;

    mic.className = '';
    if (state === 'listening') {
      mic.classList.add('se-listening');
      status.textContent = 'Listening…';
    } else if (state === 'speaking') {
      mic.classList.add('se-speaking');
      status.textContent = 'Speaking… tap to stop';
    } else {
      status.textContent = 'Ready — tap to speak';
    }
  }

  function updateTranscript(text) {
    const el = document.getElementById('shopeyes-transcript');
    if (el) el.textContent = '"' + text + '"';
  }

  // ─── MESSAGE LISTENER (from popup) ───────────────────────────────────────
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === 'ACTIVATE_VOICE') {
      if (!shopeyesUI || !document.getElementById('shopeyes-widget')) {
        injectUI();
      }
      setTimeout(() => {
        speak('Listening. What are you looking for?', () => startListening());
      }, 500);
    }
  });

  // ─── INIT ─────────────────────────────────────────────────────────────────
  if (isCosmetics() || document.readyState === 'complete') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', injectUI);
    } else {
      injectUI();
    }
  }

})();
