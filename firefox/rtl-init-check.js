(() => {
  const isRTL =
    document.documentElement.dir === 'rtl' ||
    document.documentElement.getAttribute('dir')?.toLowerCase() === 'rtl' ||
    document.body?.dir === 'rtl' ||
    document.body?.getAttribute('dir')?.toLowerCase() === 'rtl' ||
    window.getComputedStyle(document.documentElement).direction === 'rtl';

  if (isRTL) {
    chrome.runtime.sendMessage({
      language: { direction: 'RTL', backgroundColor: '#4caf50' },
    });
  }
})();

