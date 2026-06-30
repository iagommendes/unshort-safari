/**
 * Declares the `browser` global used by all Safari/Firefox Web Extensions.
 *
 * Safari exposes `browser.*` (and `chrome.*`) in content scripts and
 * background service workers. We import the namespace from
 * @types/webextension-polyfill and re-export it as a global so TypeScript
 * type-checks all `browser.*` calls without requiring an explicit import.
 */

import type Browser from "webextension-polyfill";

declare global {
  const browser: typeof Browser;
}
