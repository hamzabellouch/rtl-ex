chrome.action.onClicked.addListener(async (tab) => {
  if (!tab || !tab.id) return;

  // Avoid executing on restricted browser internal pages and add-on store
  if (tab.url && (
    tab.url.startsWith('about:') ||
    tab.url.startsWith('moz-extension://') ||
    tab.url.startsWith('view-source:') ||
    tab.url.startsWith('devtools://') ||
    tab.url.startsWith('https://addons.mozilla.org/')
  )) {
    return;
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['rtl-toggle.js'],
    });
  } catch (error) {
    console.warn('RTL Extension: Could not execute script on this page.', error);
  }
});

chrome.runtime.onMessage.addListener((request, sender) => {
  if (request?.language && sender?.tab?.id) {
    chrome.action.setBadgeText({
      text: request.language.direction || '',
      tabId: sender.tab.id,
    });
    if (request.language.backgroundColor) {
      chrome.action.setBadgeBackgroundColor({
        color: request.language.backgroundColor,
        tabId: sender.tab.id,
      });
    }
  }
});

