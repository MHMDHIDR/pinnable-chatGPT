chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.action === "openIndex") {
    chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
  }
});

const browserAction = chrome.browserAction || chrome.action;
browserAction.onClicked.addListener(function (tab) {
  chrome.tabs.create({ url: 'index.html' });
});

const URL_UNINSTALL_SURVEY = 'https://forms.gle/wFEix8D6PmwniWXj9'
chrome.runtime.setUninstallURL(URL_UNINSTALL_SURVEY, () => {});
