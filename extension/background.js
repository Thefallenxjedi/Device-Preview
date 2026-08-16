/**
 * Opens preview.html (centered devices.css phone + iframe).
 * Strips frame-blocking headers so Reddit and similar sites can load
 * inside the phone. Does not attach the debugger to the user's page.
 */

const EMBED_RULE_ID = 1;
const previewTabs = new Set();

enableEmbedRules();
chrome.runtime.onInstalled.addListener(() => enableEmbedRules());
chrome.runtime.onStartup.addListener(() => enableEmbedRules());

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab?.id) return;

  await scrubTab(tab.id);

  if (tab.url?.startsWith(chrome.runtime.getURL("preview.html"))) {
    await chrome.tabs.remove(tab.id);
    return;
  }

  if (!tab.url || !/^https?:/i.test(tab.url)) {
    console.warn("Device Preview: open a normal website first");
    return;
  }

  await enableEmbedRules();

  const previewUrl = chrome.runtime.getURL(
    `preview.html?url=${encodeURIComponent(tab.url)}`
  );

  await chrome.tabs.create({
    url: previewUrl,
    index: (tab.index ?? 0) + 1,
    openerTabId: tab.id,
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "PREVIEW_OPEN" && sender.tab?.id) {
    previewTabs.add(sender.tab.id);
    void enableEmbedRules();
    sendResponse({ ok: true });
    return true;
  }
  return undefined;
});

chrome.tabs.onRemoved.addListener((tabId) => {
  previewTabs.delete(tabId);
});

chrome.webNavigation.onCommitted.addListener((details) => {
  if (!previewTabs.has(details.tabId) || details.frameId === 0) return;
  void chrome.scripting.executeScript({
    target: { tabId: details.tabId, frameIds: [details.frameId] },
    world: "MAIN",
    injectImmediately: true,
    func: () => {
      try {
        Object.defineProperty(window, "top", { get: () => window.self });
        Object.defineProperty(window, "parent", { get: () => window.self });
      } catch {
        // page may have already locked these
      }
    },
  });
});

async function enableEmbedRules() {
  try {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [EMBED_RULE_ID],
      addRules: [
        {
          id: EMBED_RULE_ID,
          priority: 1,
          action: {
            type: "modifyHeaders",
            responseHeaders: [
              { header: "x-frame-options", operation: "remove" },
              { header: "content-security-policy", operation: "remove" },
              { header: "content-security-policy-report-only", operation: "remove" },
            ],
          },
          condition: {
            resourceTypes: ["sub_frame"],
          },
        },
      ],
    });
  } catch (error) {
    console.warn("Device Preview: could not install embed rules", error);
  }
}

async function scrubTab(tabId) {
  try {
    await chrome.debugger.sendCommand(
      { tabId },
      "Emulation.clearDeviceMetricsOverride"
    );
  } catch {
    // not attached
  }
  try {
    await chrome.debugger.sendCommand(
      { tabId },
      "Emulation.setTouchEmulationEnabled",
      { enabled: false }
    );
  } catch {
    // ignore
  }
  try {
    await chrome.debugger.detach({ tabId });
  } catch {
    // ignore
  }
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        document.getElementById("dp-root")?.remove();
      },
    });
  } catch {
    // ignore
  }
}
