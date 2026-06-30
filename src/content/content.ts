/**
 * unshort-safari — content script
 *
 * Entry point injected into every m.youtube.com page at document_start.
 * The companion content.css (also injected at document_start) handles the
 * zero-flash CSS hiding; this script adds:
 *
 *  1. An immediate hide pass once the body is available.
 *  2. A MutationObserver for infinite-scroll additions.
 *  3. Patches to history.pushState / popstate for SPA navigation.
 *  4. Reads the user's enabled/disabled preference from storage.
 */

import { hideAll, startObserver } from "./observer";

// How long to wait after a SPA navigation before re-running the hide pass.
// YouTube's renderer needs a moment to commit new page content to the DOM.
const SPA_NAV_DELAY_MS = 350;

let activeObserver: MutationObserver | null = null;

/**
 * Run a full hide pass and (re)start the observer.
 * Safe to call multiple times; always tears down the previous observer first.
 */
function activate(): void {
  hideAll();
  activeObserver?.disconnect();
  activeObserver = startObserver();
}

/**
 * Disconnect the observer and leave the DOM as-is.
 * Called when the user toggles the extension off via the popup.
 */
function deactivate(): void {
  activeObserver?.disconnect();
  activeObserver = null;
}

/**
 * Patch history.pushState and listen for popstate to detect SPA navigation.
 * YouTube navigates without triggering a real page load, so we must intercept
 * the History API to know when the page content has changed.
 */
function patchHistoryNavigation(): void {
  const originalPush = history.pushState.bind(history);

  history.pushState = (...args: Parameters<typeof history.pushState>): void => {
    originalPush(...args);
    setTimeout(activate, SPA_NAV_DELAY_MS);
  };

  window.addEventListener("popstate", () => {
    setTimeout(activate, SPA_NAV_DELAY_MS);
  });
}

/**
 * Read the user's enabled preference from browser.storage.local.
 * Defaults to true (enabled) if no value has been stored yet.
 */
async function isEnabled(): Promise<boolean> {
  const result = await browser.storage.local.get("enabled");
  // Treat missing key as enabled=true so the extension works out of the box.
  return result["enabled"] !== false;
}

/**
 * Listen for messages from the popup toggle so the user can enable/disable
 * the extension without reloading the page.
 *
 * The listener must return `true` (or a Promise) if it sends a response
 * asynchronously; returning nothing (void/undefined) is valid for fire-and-forget.
 * The webextension-polyfill types require returning `true | Promise | void`.
 */
browser.runtime.onMessage.addListener((message: unknown): undefined => {
  if (
    typeof message === "object" &&
    message !== null &&
    "enabled" in message
  ) {
    const msg = message as { enabled: boolean };
    if (msg.enabled) {
      activate();
    } else {
      deactivate();
    }
  }
  return undefined;
});

/**
 * Main initialisation — runs once when the content script loads.
 */
async function init(): Promise<void> {
  if (!(await isEnabled())) return;

  // The CSS injected at document_start already hides known Shorts elements
  // before JS runs. As soon as the body exists, do a JS pass to catch
  // anything the CSS missed (e.g. ancestor-walk cases).
  if (document.body) {
    activate();
  } else {
    document.addEventListener("DOMContentLoaded", activate, { once: true });
  }

  patchHistoryNavigation();
}

void init();
