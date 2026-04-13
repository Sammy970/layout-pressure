import type { Message } from "../types";
import { applyProfile, resetMutations, getStatus } from "./mutator";

// ─── Message handler ──────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
  try {
    switch (message.type) {
      case "APPLY_PROFILE": {
        const status = applyProfile(message.profileId);
        sendResponse({ type: "STATUS_RESPONSE", status });
        break;
      }
      case "RESET": {
        const status = resetMutations();
        sendResponse({ type: "STATUS_RESPONSE", status });
        break;
      }
      case "GET_STATUS": {
        const status = getStatus();
        sendResponse({ type: "STATUS_RESPONSE", status });
        break;
      }
    }
  } catch (err) {
    console.error("[Layout Pressure] Error handling message:", err);
    sendResponse({ type: "STATUS_RESPONSE", status: getStatus() });
  }

  // Return true to indicate we'll call sendResponse asynchronously if needed
  return true;
});

// ─── Keyboard shortcut: Alt+Shift+R to reset quickly ─────────────────────────

document.addEventListener("keydown", (e) => {
  if (e.altKey && e.shiftKey && e.key === "R") {
    resetMutations();
    // Notify panel if open
    chrome.runtime.sendMessage({ type: "STATUS_RESPONSE", status: getStatus() }).catch(() => {});
  }
});
