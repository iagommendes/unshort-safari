/**
 * MutationObserver for unshort-safari.
 *
 * Watches the live DOM for nodes added by YouTube's infinite scroll and
 * SPA navigation, then hides any Shorts elements that arrive after the
 * initial page load. All work is deferred to browser idle time via
 * requestIdleCallback so scroll performance is never impacted.
 *
 * Throttle safety: if the YouTube page enters a rendering storm (e.g. an
 * A/B experiment that hammers mutations), the observer disconnects and
 * reconnects after a cool-down period to prevent runaway CPU usage.
 */

import { ANCESTOR_WALK_SELECTORS, DIRECT_SELECTORS } from "./selectors";

const DEBOUNCE_MS = 120;
const IDLE_TIMEOUT_MS = 500;
const THROTTLE_WINDOW_MS = 1_000;
const THROTTLE_MAX_CALLBACKS = 200;
const THROTTLE_COOLDOWN_MS = 2_000;

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let callbackCount = 0;
let throttleWindowStart = Date.now();
let observer: MutationObserver | null = null;

/**
 * Hide all direct-selector targets within a given root.
 */
function hideDirectTargets(root: Element | Document): void {
  for (const selector of DIRECT_SELECTORS) {
    try {
      root.querySelectorAll(selector).forEach((el) => {
        (el as HTMLElement).style.setProperty("display", "none", "important");
      });
    } catch {
      // Malformed selector — skip rather than throw
    }
  }
}

/**
 * Find descendant marker elements and hide their ancestor containers.
 */
function hideAncestorTargets(root: Element | Document): void {
  for (const { find, upTo } of ANCESTOR_WALK_SELECTORS) {
    try {
      root.querySelectorAll(find).forEach((el) => {
        const ancestor = el.closest(upTo);
        if (ancestor) {
          (ancestor as HTMLElement).style.setProperty(
            "display",
            "none",
            "important"
          );
        }
      });
    } catch {
      // Malformed selector — skip rather than throw
    }
  }
}

/**
 * Run a full hide pass on the document (or a subtree).
 * Called after debounce + idle scheduling.
 */
export function hideAll(root: Element | Document = document): void {
  hideDirectTargets(root);
  hideAncestorTargets(root);
}

/**
 * Mutation callback — debounced and deferred to idle time.
 */
function onMutation(): void {
  // Throttle safety: count callbacks in the current window.
  const now = Date.now();
  if (now - throttleWindowStart > THROTTLE_WINDOW_MS) {
    callbackCount = 0;
    throttleWindowStart = now;
  }
  callbackCount++;

  if (callbackCount > THROTTLE_MAX_CALLBACKS) {
    // Too many mutations — enter cool-down.
    observer?.disconnect();
    setTimeout(() => {
      observer?.observe(document.body, OBSERVER_INIT);
      callbackCount = 0;
      throttleWindowStart = Date.now();
    }, THROTTLE_COOLDOWN_MS);
    return;
  }

  // Debounce: collapse burst into a single idle-scheduled call.
  if (debounceTimer !== null) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    requestIdleCallback(() => hideAll(), { timeout: IDLE_TIMEOUT_MS });
  }, DEBOUNCE_MS);
}

const OBSERVER_INIT: MutationObserverInit = {
  childList: true,
  subtree: true,
  // attributes and characterData are false by default — avoids
  // unnecessary callbacks for style/class/text mutations.
};

/**
 * Start the MutationObserver. Returns a handle so the caller can
 * disconnect it if the user disables the extension at runtime.
 */
export function startObserver(): MutationObserver {
  observer = new MutationObserver(onMutation);
  observer.observe(document.body, OBSERVER_INIT);
  return observer;
}
