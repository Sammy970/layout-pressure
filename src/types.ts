// ─── Stress Profiles ────────────────────────────────────────────────────────

export type ProfileId =
  | "long-names"
  | "long-labels"
  | "long-emails"
  | "huge-numbers"
  | "no-spaces"
  | "verbose"
  | "empty"
  | "all-caps"
  | "rtl-mixed"
  | "symbols"
  | "long-addresses";

export interface StressProfile {
  id: ProfileId;
  label: string;
  description: string;
  /** Icon character shown in the UI */
  icon: string;
  /** Given the original text, return a stressed replacement */
  transform: (original: string, ctx: MutationContext) => string;
}

export interface MutationContext {
  /** The element that owns the text node */
  element: Element;
  /** Detected semantic role of the element */
  role: ElementRole;
  /** Approximate char count of original */
  originalLength: number;
}

// ─── Element Classification ──────────────────────────────────────────────────

export type ElementRole =
  | "button"
  | "label"
  | "heading"
  | "body-text"
  | "input-placeholder"
  | "input-value"
  | "image-alt"
  | "link"
  | "table-cell"
  | "badge"
  | "price"
  | "date"
  | "nav-item"
  | "unknown";

// ─── Mutation Records ────────────────────────────────────────────────────────

/**
 * One MutationRecord per text node that was touched.
 * Stored in a WeakMap so GC can clean up if nodes are removed.
 */
export interface TextNodeMutation {
  node: Text;
  original: string;
  mutated: string;
  profileId: ProfileId;
}

// ─── Extension Messages ──────────────────────────────────────────────────────

export type Message =
  | { type: "APPLY_PROFILE"; profileId: ProfileId }
  | { type: "RESET" }
  | { type: "GET_STATUS" }
  | { type: "STATUS_RESPONSE"; status: ContentStatus };

export interface ContentStatus {
  active: boolean;
  profileId: ProfileId | null;
  mutatedCount: number;
  totalScanned: number;
}

// ─── Scanner Options ─────────────────────────────────────────────────────────

export interface ScanOptions {
  /** Minimum character count to bother mutating */
  minLength: number;
  /** Skip elements matching these selectors */
  skipSelectors: string[];
  /** Include hidden elements */
  includeHidden: boolean;
}

export const DEFAULT_SCAN_OPTIONS: ScanOptions = {
  minLength: 1,
  skipSelectors: [
    "script",
    "style",
    "noscript",
    "code",
    "pre",
    "kbd",
    "samp",
    "var",
    "svg",
    "math",
    "[data-layout-pressure-skip]",
    "[aria-hidden='true']",
  ],
  includeHidden: false,
};
