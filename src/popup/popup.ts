/**
 * unshort-safari — popup script
 *
 * Reads the current enabled/disabled state from browser.storage.local,
 * reflects it in the toggle UI, and writes back the new state when the
 * user flips the toggle.  A message is also sent to the background script
 * so active m.youtube.com tabs update immediately without needing a reload.
 */

const toggle = document.getElementById("toggle") as HTMLInputElement;
const toggleText = document.getElementById("toggle-text") as HTMLSpanElement;

function updateLabel(enabled: boolean): void {
  toggleText.textContent = enabled ? "Enabled" : "Disabled";
  toggle.setAttribute("aria-checked", String(enabled));
}

// Read the stored preference and set the initial toggle state.
void browser.storage.local.get("enabled").then((result) => {
  const enabled = result["enabled"] !== false; // default true
  toggle.checked = enabled;
  updateLabel(enabled);
});

// When the user flips the toggle, persist the new state and notify tabs.
toggle.addEventListener("change", () => {
  const enabled = toggle.checked;
  updateLabel(enabled);
  void browser.storage.local.set({ enabled });
  void browser.runtime.sendMessage({ enabled });
});
