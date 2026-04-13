import type { Message, ContentStatus, ProfileId } from "../types";
import { PROFILES } from "../content/profiles";

// ─── Short descriptions shown in the UI ──────────────────────────────────────
const SHORT_DESC: Record<string, string> = {
  "long-names":     "Extra-long personal and company names",
  "verbose":        "Long button and label text",
  "long-emails":    "Unbreakable email and URL strings",
  "huge-numbers":   "Large prices and numeric values",
  "no-spaces":      "Very long words with no word breaks",
  "long-addresses": "Multi-part verbose address strings",
  "empty":          "Empty, whitespace, or placeholder values",
};

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const headerBadge  = document.getElementById("headerBadge")!;
const meterFill    = document.getElementById("meterFill")!;
const meterCount   = document.getElementById("meterCount")!;
const profilesGrid = document.getElementById("profilesGrid")!;
const resetBtn     = document.getElementById("resetBtn") as HTMLButtonElement;
const footerStatus = document.getElementById("footerStatus")!;
const sectionHint  = document.getElementById("sectionHint")!;

// ─── State ────────────────────────────────────────────────────────────────────
let currentProfileId: ProfileId | null = null;
let isLoading = false;

// ─── Render ───────────────────────────────────────────────────────────────────
function renderProfiles(): void {
  profilesGrid.innerHTML = "";

  PROFILES.forEach((profile, i) => {
    const row = document.createElement("button");
    row.className = "profile-row";
    row.dataset.profileId = profile.id;
    row.style.animationDelay = `${i * 30}ms`;

    row.innerHTML = `
      <span class="profile-glyph">${profile.icon}</span>
      <span class="profile-text">
        <span class="profile-name">${profile.label}</span>
        <span class="profile-desc">${SHORT_DESC[profile.id] ?? profile.description}</span>
      </span>
      <span class="profile-dot"></span>
    `;

    row.addEventListener("click", () => handleProfileClick(profile.id));
    profilesGrid.appendChild(row);
  });
}

// ─── Update UI ────────────────────────────────────────────────────────────────
function updateStatus(status: ContentStatus): void {
  currentProfileId = status.profileId;

  if (isLoading) {
    headerBadge.textContent = "WORKING";
    headerBadge.className = "header-badge loading";
    meterFill.style.width = "20%";
    meterCount.textContent = "…";
    meterCount.classList.remove("active");
    footerStatus.textContent = "Scanning…";
    sectionHint.textContent = "applying…";
    return;
  }

  if (status.active && status.profileId) {
    const profile = PROFILES.find((p) => p.id === status.profileId);
    const pct = Math.min(100, Math.round((status.mutatedCount / 400) * 100));

    headerBadge.textContent = "ACTIVE";
    headerBadge.className = "header-badge active";
    meterFill.style.width = `${Math.max(pct, 5)}%`;
    meterCount.textContent = `${status.mutatedCount} nodes`;
    meterCount.classList.add("active");
    footerStatus.textContent = profile?.label ?? status.profileId;
    sectionHint.textContent = "click again to deactivate";
  } else {
    headerBadge.textContent = "IDLE";
    headerBadge.className = "header-badge";
    meterFill.style.width = "0%";
    meterCount.textContent = "—";
    meterCount.classList.remove("active");
    footerStatus.textContent = "Ready";
    sectionHint.textContent = "pick one to apply";
  }

  for (const row of profilesGrid.querySelectorAll<HTMLElement>(".profile-row")) {
    const id = row.dataset.profileId as ProfileId;
    row.classList.toggle("selected", id === status.profileId && status.active);
  }

  resetBtn.disabled = !status.active;
}

// ─── Messaging ────────────────────────────────────────────────────────────────
async function sendToContent(message: Message): Promise<ContentStatus | null> {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const tab = tabs[0];
  if (!tab?.id) return null;

  try {
    const response = await chrome.tabs.sendMessage(tab.id, message);
    if (response?.type === "STATUS_RESPONSE") return response.status as ContentStatus;
  } catch {
    headerBadge.textContent = "N/A";
    headerBadge.className = "header-badge";
    footerStatus.textContent = "Cannot run on this page";
  }
  return null;
}

// ─── Handlers ─────────────────────────────────────────────────────────────────
async function handleProfileClick(profileId: ProfileId): Promise<void> {
  if (isLoading) return;

  if (currentProfileId === profileId) {
    isLoading = true;
    updateStatus({ active: false, profileId: null, mutatedCount: 0, totalScanned: 0 });
    const status = await sendToContent({ type: "RESET" });
    isLoading = false;
    if (status) updateStatus(status);
    return;
  }

  isLoading = true;
  updateStatus({ active: false, profileId: null, mutatedCount: 0, totalScanned: 0 });
  const status = await sendToContent({ type: "APPLY_PROFILE", profileId });
  isLoading = false;
  if (status) updateStatus(status);
}

async function handleReset(): Promise<void> {
  if (isLoading) return;
  isLoading = true;
  updateStatus({ active: false, profileId: null, mutatedCount: 0, totalScanned: 0 });
  const status = await sendToContent({ type: "RESET" });
  isLoading = false;
  if (status) updateStatus(status);
}

async function syncStatus(): Promise<void> {
  const status = await sendToContent({ type: "GET_STATUS" });
  if (status) updateStatus(status);
}

// ─── Init ─────────────────────────────────────────────────────────────────────
renderProfiles();
resetBtn.addEventListener("click", handleReset);
syncStatus();

chrome.tabs.onActivated.addListener(() => {
  currentProfileId = null;
  syncStatus();
});

chrome.tabs.onUpdated.addListener((_tabId, changeInfo) => {
  if (changeInfo.status === "complete") syncStatus();
});
