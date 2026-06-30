import type Browser from "webextension-polyfill";

/**
 * unshort-safari — background service worker (Manifest V3)
 *
 * Responsibilities:
 *  - Initialise default storage values on first install.
 *  - Relay enable/disable state changes from the popup to all active
 *    content scripts in m.youtube.com tabs.
 *
 * Kept intentionally minimal; Safari terminates service workers aggressively,
 * so no persistent state should live here (use browser.storage instead).
 */

browser.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    // Set default preference: extension enabled.
    void browser.storage.local.set({ enabled: true });
  }
});

/**
 * Forward enable/disable messages from the popup to the content script
 * running in any m.youtube.com tab.
 */
browser.runtime.onMessage.addListener(
  (message: unknown, sender: Browser.Runtime.MessageSender): undefined => {
    if (
      typeof message !== "object" ||
      message === null ||
      !("enabled" in message)
    ) {
      return undefined;
    }

    // Broadcast to all m.youtube.com tabs (excluding the popup sender).
    void browser.tabs.query({ url: "*://m.youtube.com/*" }).then((tabs) => {
      for (const tab of tabs) {
        if (tab.id !== undefined && tab.id !== sender.tab?.id) {
          void browser.tabs.sendMessage(tab.id, message);
        }
      }
    });

    return undefined;
  }
);
