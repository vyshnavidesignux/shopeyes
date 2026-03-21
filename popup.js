// popup.js – ShopEyes popup interactions

document.getElementById('popupMic').addEventListener('click', () => {
  // Send message to content script to activate voice on the page
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'ACTIVATE_VOICE' });
      window.close(); // Close popup so user can interact with page
    }
  });
});
