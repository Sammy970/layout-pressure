import type { ProfileId, ContentStatus } from "../types";
import { PROFILES, resetSeed } from "./profiles";
import { scanDocument } from "./scanner";

// ─── Mutation State ───────────────────────────────────────────────────────────

interface TextNodeRecord {
  node: Text;
  original: string;
  mutated: string;
}

interface InputRecord {
  element: HTMLInputElement | HTMLTextAreaElement;
  attribute: "placeholder";
  original: string;
  mutated: string;
}

interface ImageRecord {
  element: HTMLImageElement;
  original: string;
  mutated: string;
}

interface MutationState {
  active: boolean;
  profileId: ProfileId | null;
  textRecords: TextNodeRecord[];
  inputRecords: InputRecord[];
  imageRecords: ImageRecord[];
  observer: MutationObserver | null;
  /** WeakMap for O(1) lookup: is this text node one we own? */
  ownedNodes: WeakMap<Text, TextNodeRecord>;
}

const state: MutationState = {
  active: false,
  profileId: null,
  textRecords: [],
  inputRecords: [],
  imageRecords: [],
  observer: null,
  ownedNodes: new WeakMap(),
};

// ─── MutationObserver — throttled, O(1) lookup ───────────────────────────────
// The original implementation used Array.find() per mutation = O(N*M) cost.
// Using a WeakMap makes lookup O(1). We also debounce so re-render cascades
// don't fire reapply hundreds of times per second.

let _applyInProgress = false;
let _reapplyTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleReapply(): void {
  if (_reapplyTimer !== null) return; // already scheduled
  _reapplyTimer = setTimeout(() => {
    _reapplyTimer = null;
    if (state.active) reapplyCurrentProfile();
  }, 50); // 50ms debounce — catches React batched re-renders
}

function setupObserver(): void {
  if (state.observer) return;

  state.observer = new MutationObserver((mutations) => {
    if (_applyInProgress) return;
    if (!state.active) return;

    for (const mut of mutations) {
      if (mut.type !== "characterData") continue;
      const node = mut.target as Text;
      const record = state.ownedNodes.get(node);
      if (!record) continue;
      // If the current content no longer matches our mutated value,
      // a framework reset it — schedule a re-apply
      if (node.textContent !== record.mutated) {
        scheduleReapply();
        return; // one is enough to trigger a reapply
      }
    }
  });

  state.observer.observe(document.body, {
    subtree: true,
    characterData: true,
    // Don't observe childList — we don't re-scan on new nodes in v1,
    // and observing childList on large SPAs fires constantly
  });
}

function teardownObserver(): void {
  if (_reapplyTimer !== null) {
    clearTimeout(_reapplyTimer);
    _reapplyTimer = null;
  }
  state.observer?.disconnect();
  state.observer = null;
}

// ─── Apply ────────────────────────────────────────────────────────────────────

export function applyProfile(profileId: ProfileId): ContentStatus {
  const profile = PROFILES.find((p) => p.id === profileId);
  if (!profile) throw new Error(`Unknown profile: ${profileId}`);

  if (state.active) resetMutations();

  resetSeed();
  _applyInProgress = true;

  // Disconnect observer during apply so our own writes don't trigger callbacks
  state.observer?.disconnect();

  try {
    const scanResult = scanDocument();
    const totalScanned =
      scanResult.textNodes.length + scanResult.inputs.length + scanResult.imageAlts.length;

    // Batch all DOM writes together — collect first, then write
    // This lets the browser batch reflows instead of interleaving reads/writes.
    const textWrites: Array<{ node: Text; value: string; original: string }> = [];
    const inputWrites: Array<{ el: HTMLInputElement | HTMLTextAreaElement; value: string; original: string }> = [];
    const imageWrites: Array<{ el: HTMLImageElement; value: string; original: string }> = [];

    // ── Collect ──
    for (const item of scanResult.textNodes) {
      const replacement = profile.transform(item.text, {
        element: item.element,
        role: item.role,
        originalLength: item.text.trim().length,
      });
      textWrites.push({ node: item.node, value: replacement, original: item.text });
    }

    for (const item of scanResult.inputs) {
      const replacement = profile.transform(item.text, {
        element: item.element,
        role: item.role,
        originalLength: item.text.trim().length,
      });
      inputWrites.push({ el: item.element, value: replacement, original: item.text });
    }

    for (const item of scanResult.imageAlts) {
      const replacement = profile.transform(item.text, {
        element: item.element,
        role: "unknown",
        originalLength: item.text.trim().length,
      });
      imageWrites.push({ el: item.element, value: replacement, original: item.text });
    }

    // ── Write (all DOM mutations in one batch) ──
    for (const w of textWrites) {
      w.node.textContent = w.value;
      const record: TextNodeRecord = { node: w.node, original: w.original, mutated: w.value };
      state.textRecords.push(record);
      state.ownedNodes.set(w.node, record);
    }

    for (const w of inputWrites) {
      w.el.placeholder = w.value;
      state.inputRecords.push({ element: w.el, attribute: "placeholder", original: w.original, mutated: w.value });
    }

    for (const w of imageWrites) {
      w.el.alt = w.value;
      state.imageRecords.push({ element: w.el, original: w.original, mutated: w.value });
    }

    state.active = true;
    state.profileId = profileId;

    setupObserver();

    return {
      active: true,
      profileId,
      mutatedCount: state.textRecords.length + state.inputRecords.length + state.imageRecords.length,
      totalScanned,
    };
  } finally {
    _applyInProgress = false;
  }
}

// ─── Re-apply (framework re-render recovery) ─────────────────────────────────

function reapplyCurrentProfile(): void {
  if (!state.profileId) return;

  _applyInProgress = true;
  state.observer?.disconnect();

  try {
    for (const record of state.textRecords) {
      if (record.node.isConnected && record.node.textContent !== record.mutated) {
        record.node.textContent = record.mutated;
      }
    }
  } finally {
    _applyInProgress = false;
    // Re-attach observer after re-apply
    if (state.observer && state.active) {
      state.observer.observe(document.body, {
        subtree: true,
        characterData: true,
      });
    }
  }
}

// ─── Reset ────────────────────────────────────────────────────────────────────

export function resetMutations(): ContentStatus {
  teardownObserver();
  _applyInProgress = true;

  try {
    for (const record of state.textRecords) {
      if (record.node.isConnected) {
        record.node.textContent = record.original;
      }
    }
    for (const record of state.inputRecords) {
      if (record.element.isConnected) {
        record.element.placeholder = record.original;
      }
    }
    for (const record of state.imageRecords) {
      if (record.element.isConnected) {
        record.element.alt = record.original;
      }
    }
  } finally {
    _applyInProgress = false;
  }

  state.active = false;
  state.profileId = null;
  state.textRecords = [];
  state.inputRecords = [];
  state.imageRecords = [];
  state.ownedNodes = new WeakMap();

  return { active: false, profileId: null, mutatedCount: 0, totalScanned: 0 };
}

// ─── Status ───────────────────────────────────────────────────────────────────

export function getStatus(): ContentStatus {
  const mutatedCount =
    state.textRecords.length + state.inputRecords.length + state.imageRecords.length;
  return {
    active: state.active,
    profileId: state.profileId,
    mutatedCount,
    totalScanned: mutatedCount,
  };
}
