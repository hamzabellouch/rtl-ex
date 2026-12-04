(() => {
  const STYLE_ID = 'rtl-extension-custom-styles';

  const sendBadgeMessage = (language) => {
    if (!chrome.runtime?.id) return;
    try {
      const result = chrome.runtime.sendMessage({ language });
      if (result && typeof result.catch === 'function') {
        result.catch(() => {});
      }
    } catch (_) {}
  };

  const saveOriginalDir = (el) => {
    if (el && el.dataset.rtlOrigDir === undefined) {
      el.dataset.rtlOrigDir = el.hasAttribute('dir') ? el.getAttribute('dir') : '__none__';
    }
  };

  const restoreDir = (el) => {
    if (!el) return;
    const orig = el.dataset.rtlOrigDir;
    if (orig !== undefined) {
      if (orig === '__none__') {
        el.removeAttribute('dir');
      } else if (orig.toLowerCase() === 'rtl') {
        el.setAttribute('dir', 'ltr');
      } else {
        el.setAttribute('dir', orig);
      }
      delete el.dataset.rtlOrigDir;
    } else {
      el.setAttribute('dir', 'ltr');
    }
  };

  const isRTL =
    document.documentElement.dir === 'rtl' ||
    document.documentElement.getAttribute('dir')?.toLowerCase() === 'rtl' ||
    document.body?.dir === 'rtl' ||
    document.body?.getAttribute('dir')?.toLowerCase() === 'rtl' ||
    window.getComputedStyle(document.documentElement).direction === 'rtl' ||
    (document.body && window.getComputedStyle(document.body).direction === 'rtl');

  if (!isRTL) {
    // 1. Save original dir and set RTL on documentElement and body
    saveOriginalDir(document.documentElement);
    document.documentElement.setAttribute('dir', 'rtl');
    if (document.body) {
      saveOriginalDir(document.body);
      document.body.setAttribute('dir', 'rtl');
    }

    // 2. Inject override stylesheet for stubborn websites (YouTube, Twitter, etc.)
    let styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      styleEl.textContent = `
        /* 1. Global Document & App Containers Direction */
        html[dir="rtl"],
        html[dir="rtl"] body,
        html[dir="rtl"] #root,
        html[dir="rtl"] #__next,
        html[dir="rtl"] #app,
        html[dir="rtl"] ytd-app,
        html[dir="rtl"] #content,
        html[dir="rtl"] #page-manager,
        html[dir="rtl"] #columns,
        html[dir="rtl"] #primary,
        html[dir="rtl"] #secondary,
        html[dir="rtl"] main,
        html[dir="rtl"] [role="main"],
        html[dir="rtl"] article,
        html[dir="rtl"] section {
          direction: rtl !important;
        }

        /* 2. Text Containers, Paragraphs & Headings */
        html[dir="rtl"] p,
        html[dir="rtl"] h1,
        html[dir="rtl"] h2,
        html[dir="rtl"] h3,
        html[dir="rtl"] h4,
        html[dir="rtl"] h5,
        html[dir="rtl"] h6,
        html[dir="rtl"] li,
        html[dir="rtl"] blockquote,
        html[dir="rtl"] yt-formatted-string,
        html[dir="rtl"] #video-title,
        html[dir="rtl"] #title,
        html[dir="rtl"] #description,
        html[dir="rtl"] #content-text {
          text-align: start !important;
        }

        /* 3. Universal Inputs, Textareas, Selects */
        html[dir="rtl"] input:not([type="password"]):not([type="number"]):not([type="email"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]),
        html[dir="rtl"] textarea,
        html[dir="rtl"] select,
        html[dir="rtl"] [contenteditable="true"] {
          direction: rtl !important;
          text-align: right !important;
        }

        /* 4. Universal Input-Groups & Button-Groups Logical Border-Radius */
        html[dir="rtl"] [class*="input-group"] > :first-child,
        html[dir="rtl"] [class*="btn-group"] > :first-child,
        html[dir="rtl"] [class*="button-group"] > :first-child,
        html[dir="rtl"] [role="group"] > :first-child,
        html[dir="rtl"] .join > :first-child {
          border-start-end-radius: 0 !important;
          border-end-end-radius: 0 !important;
        }

        html[dir="rtl"] [class*="input-group"] > :last-child,
        html[dir="rtl"] [class*="btn-group"] > :last-child,
        html[dir="rtl"] [class*="button-group"] > :last-child,
        html[dir="rtl"] [role="group"] > :last-child,
        html[dir="rtl"] .join > :last-child {
          border-start-start-radius: 0 !important;
          border-end-start-radius: 0 !important;
        }

        /* 5. Connected Sibling Inputs & Action Buttons (e.g. input + button) */
        html[dir="rtl"] input + button,
        html[dir="rtl"] input + [type="submit"],
        html[dir="rtl"] input + [type="button"],
        html[dir="rtl"] [class*="input"] + [class*="btn"],
        html[dir="rtl"] [class*="input"] + [class*="button"] {
          border-top-right-radius: 0 !important;
          border-bottom-right-radius: 0 !important;
          border-right: none !important;
        }

        /* 6. YouTube Searchbox Specific Capsule Fix */
        html[dir="rtl"] #container.ytd-searchbox,
        html[dir="rtl"] .ytSearchboxComponentInputBox {
          border-radius: 0 40px 40px 0 !important;
          margin-left: 0 !important;
          margin-right: 32px !important;
        }

        html[dir="rtl"] #search-icon-legacy.ytd-searchbox,
        html[dir="rtl"] .ytSearchboxComponentSearchButton {
          border-radius: 40px 0 0 40px !important;
          border-right: none !important;
          border-left: 1px solid var(--ytd-searchbox-legacy-border-color, rgba(255, 255, 255, 0.2)) !important;
        }

        html[dir="rtl"] #search-form.ytd-searchbox,
        html[dir="rtl"] .ytSearchboxComponentSearchForm {
          display: flex !important;
          flex-direction: row !important;
        }

        html[dir="rtl"] #search-input.ytd-searchbox input,
        html[dir="rtl"] .ytSearchboxComponentInput {
          text-align: right !important;
        }

        /* 7. Preserve LTR for Code Blocks and Media Players */
        pre, code, kbd, samp,
        .html5-video-player,
        .ytp-chrome-bottom,
        video, audio {
          direction: ltr !important;
          text-align: left !important;
        }
      `;
      (document.head || document.documentElement).appendChild(styleEl);
    }

    sendBadgeMessage({ direction: 'RTL', backgroundColor: '#4caf50' });
  } else {
    // Restore original dir or LTR
    restoreDir(document.documentElement);
    restoreDir(document.body);

    // Remove injected style sheet
    const styleEl = document.getElementById(STYLE_ID);
    if (styleEl) {
      styleEl.remove();
    }

    sendBadgeMessage({ direction: '', backgroundColor: [0, 0, 0, 0] });
  }
})();


