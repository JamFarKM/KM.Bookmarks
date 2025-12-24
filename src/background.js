if (chrome?.action?.onClicked) {
  chrome.action.onClicked.addListener((tab) => {
    const payload = {
      type: 'open-add-current-tab',
      tab: {
        title: tab.title || '',
        url: tab.url || '',
      },
    };

    chrome.tabs.create({}, (newTab) => {
      if (!newTab?.id) {
        chrome.runtime.sendMessage(payload);
        return;
      }

      const targetTabId = newTab.id;
      const handleUpdated = (updatedTabId, info) => {
        if (updatedTabId !== targetTabId || info.status !== 'complete') return;
        chrome.tabs.onUpdated.removeListener(handleUpdated);
        chrome.tabs.update(targetTabId, { active: true });
        chrome.runtime.sendMessage(payload);
      };

      chrome.tabs.onUpdated.addListener(handleUpdated);
    });
  });
}

if (chrome?.contextMenus?.create) {
  chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
      id: 'show-shortcuts',
      title: 'Show Shortcuts',
      contexts: ['action'],
    });
  });
}

if (chrome?.contextMenus?.onClicked) {
  chrome.contextMenus.onClicked.addListener((info) => {
    if (info.menuItemId !== 'show-shortcuts') return;
    const url = chrome.runtime.getURL('index.html?shortcuts=1');
    chrome.tabs.create({ url });
  });
}

if (chrome?.commands?.onCommand) {
  chrome.commands.onCommand.addListener((command) => {
    if (command !== 'open-new-tab-focus-search') return;
    const url = chrome.runtime.getURL('index.html?focus=1');
    chrome.tabs.create({ url });
  });
}

if (chrome?.commands?.onCommand) {
  chrome.commands.onCommand.addListener((command) => {
    if (command !== 'open-add-current-tab') return;
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.url) return;
      const payload = {
        type: 'open-add-current-tab',
        tab: {
          title: tab.title || tab.url,
          url: tab.url,
        },
      };
      const url = chrome.runtime.getURL('index.html?add=1');
      chrome.tabs.create({ url }, (newTab) => {
        if (!newTab?.id) {
          chrome.runtime.sendMessage(payload);
          return;
        }
        const targetTabId = newTab.id;
        const handleUpdated = (updatedTabId, info) => {
          if (updatedTabId !== targetTabId || info.status !== 'complete') return;
          chrome.tabs.onUpdated.removeListener(handleUpdated);
          chrome.tabs.update(targetTabId, { active: true });
          chrome.tabs.sendMessage(targetTabId, payload);
        };
        chrome.tabs.onUpdated.addListener(handleUpdated);
      });
    });
  });
}
