import type { Message, ContentStatus, ProfileId } from "../types";
import { PROFILES } from "../content/profiles";

// ─── Per-profile accent colors (stripe + glyph bg) ───────────────────────────
const PROFILE_COLORS: Record<string, { stripe: string; glyph: string }> = {
  "long-names":    { stripe: "#5b8af5", glyph: "rgba(91,138,245,.15)" },
  "verbose":       { stripe: "#a78bfa", glyph: "rgba(167,139,250,.15)" },
  "long-emails":   { stripe: "#22d3ee", glyph: "rgba(34,211,238,.15)" },
  "huge-numbers":  { stripe: "#f59e0b", glyph: "rgba(245,158,11,.15)" },
  "no-spaces":     { stripe: "#ef4444", glyph: "rgba(239,68,68,.15)" },
  "long-addresses":{ stripe: "#10b981", glyph: "rgba(16,185,129,.15)" },
  "empty":         { stripe: "#6b7280", glyph: "rgba(107,114,128,.15)" },
};

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const headerBadge    = document.getElementById("headerBadge")!;
const meterFill      = document.getElementById("meterFill")!;
const meterCount     = document.getElementById("meterCount")!;
const profilesGrid   = document.getElementById("profilesGrid")!;
const resetBtn       = document.getElementById("resetBtn") as HTMLButtonElement;
const footerStatus   = document.getElementById("footerStatus")!;

// ─── State ────────────────────────────────────────────────────────────────────
let currentProfileId: ProfileId | null = null;
let isLoading = false;

// ─── Render profiles ──────────────────────────────────────────────────────────
function renderProfiles(): void {
  profilesGrid.innerHTML = "";

  PROFILES.forEach((profile, i) => {
    const colors = PROFILE_COLORS[profile.id] ?? { stripe: "#ff6b2b", glyph: "rgba(255,107,43,.15)" };

    const row = document.createElement("button");
    row.className = "profile-row";
    row.dataset.profileId = profile.id;
    row.style.setProperty("--stripe-color", colors.stripe);
    row.style.setProperty("--glyph-bg", colors.glyph);
    row.style.animationDelay = `${i * 35}ms`;

    row.innerHTML = `
      <span class="profile-stripe"></span>
      <span class="profile-inner">
        <span class="profile-glyph">${profile.icon}</span>
        <span class="profile-text">
          <span class="profile-name">${profile.label}</span>
          <span class="profile-desc">${profile.description}</span>
        </span>
        <span class="profile-indicator"></span>
      </span>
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
    meterFill.style.width = "30%";
    meterCount.textContent = "…";
    meterCount.classList.remove("active");
    footerStatus.textContent = "Scanning…";
    return;
  }

  if (status.active && status.profileId) {
    const profile = PROFILES.find((p) => p.id === status.profileId);
    const pct = Math.min(100, Math.round((status.mutatedCount / 500) * 100));

    headerBadge.textContent = "ACTIVE";
    headerBadge.className = "header-badge active";
    meterFill.style.width = `${Math.max(pct, 8)}%`;
    meterCount.textContent = `${status.mutatedCount} nodes`;
    meterCount.classList.add("active");
    footerStatus.textContent = profile?.label ?? status.profileId;
  } else {
    headerBadge.textContent = "IDLE";
    headerBadge.className = "header-badge";
    meterFill.style.width = "0%";
    meterCount.textContent = "—";
    meterCount.classList.remove("active");
    footerStatus.textContent = "Ready";
  }

  // Profile row highlights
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
