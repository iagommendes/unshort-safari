/**
 * DOM selector catalogue for m.youtube.com Shorts elements.
 *
 * YouTube uses custom elements (ytm- prefix) with shady DOM, so every
 * selector below is reachable via standard querySelector / CSS without
 * any shadowRoot traversal.
 *
 * Keep this file as the single source of truth; update selectors here
 * when YouTube ships a UI change.
 */

/**
 * Selectors for elements that can be hidden entirely via display:none.
 * These map 1-to-1 to the CSS rules in content.css, but are also
 * applied programmatically after SPA navigation or infinite-scroll events.
 */
export const DIRECT_SELECTORS: readonly string[] = [
  // Bottom nav Shorts tab
  "ytm-pivot-bar-item-renderer:has(.pivot-shorts)",

  // Home feed shelves
  "ytm-reel-shelf-renderer",
  "ytm-shorts-lockup-view-model",
  "ytm-shorts-lockup-view-model-v2",

  // Rich sections whose children are Shorts
  "ytm-rich-section-renderer:has(ytm-shorts-lockup-view-model)",
  "ytm-rich-section-renderer:has(ytm-reel-shelf-renderer)",

  // Search page Shorts grid shelf
  "grid-shelf-view-model:has(ytm-shorts-lockup-view-model)",

  // Channel page Shorts tab
  "yt-tab-shape[tab-title='Shorts']",

  // Search results Shorts cards
  "ytm-search ytm-video-with-context-renderer:has([data-style='SHORTS'])",
];

/**
 * Selectors that require finding a descendant marker and then hiding
 * an ancestor container. CSS :has() cannot walk upward, so the JS
 * MutationObserver handles these cases via Element.closest().
 */
export interface AncestorWalkSelector {
  /** querySelector pattern to find the marker element */
  find: string;
  /** CSS selector passed to Element.closest() to reach the container to hide */
  upTo: string;
}

export const ANCESTOR_WALK_SELECTORS: readonly AncestorWalkSelector[] = [
  {
    // Any video card bearing a SHORTS duration badge
    find: "ytm-thumbnail-overlay-time-status-renderer[data-style='SHORTS']",
    upTo: "ytm-video-with-context-renderer, ytm-compact-video-renderer",
  },
  {
    // Shorts items inside a rich-item container on the home grid
    find: "ytm-shorts-lockup-view-model",
    upTo: "ytm-rich-item-renderer",
  },
];
