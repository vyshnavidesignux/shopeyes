// background.js – ShopEyes Service Worker
// Handles extension lifecycle and tab messaging

chrome.runtime.onInstalled.addListener(() => {
  console.log('ShopEyes installed. Voice commerce assistant ready.');
});

// Relay messages between popup and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'RELAY_TO_TAB') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, message.payload);
      }
    });
  }
  return true;
});

// Update icon state based on page type (optional cosmetics badge)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    const cosmeticSites = ['sephora', 'ulta', 'fenty', 'maccosmetics', 'glossier', 'nars'];
    const isCosmeticSite = cosmeticSites.some(s => tab.url.toLowerCase().includes(s));

    if (isCosmeticSite) {
      chrome.action.setBadgeText({ tabId, text: '●' });
      chrome.action.setBadgeBackgroundColor({ tabId, color: '#c4606a' });
    } else {
      chrome.action.setBadgeText({ tabId, text: '' });
    }
  }
});
