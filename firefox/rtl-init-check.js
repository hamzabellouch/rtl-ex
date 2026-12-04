(() => {
  const isRTL =
    document.documentElement.dir === 'rtl' ||
    document.documentElement.getAttribute('dir')?.toLowerCase() === 'rtl' ||
    document.body?.dir === 'rtl' ||
    document.body?.getAttribute('dir')?.toLowerCase() === 'rtl' ||
    window.getComputedStyle(document.documentElement).direction === 'rtl' ||
    (document.body && window.getComputedStyle(document.body).direction === 'rtl');

  if (isRTL && chrome.runtime?.id) {
    try {
      const result = chrome.runtime.sendMessage({
        language: { direction: 'RTL', backgroundColor: '#4caf50' },
      });
      if (result && typeof result.catch === 'function') {
        result.catch(() => {});
      }
    } catch (_) {}
  }
})();

