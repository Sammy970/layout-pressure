import type { StressProfile, MutationContext } from "../types";

// ─── Sample Corpus ───────────────────────────────────────────────────────────

const LONG_NAMES = [
  "Bartholomew Christophersen-Wainwright",
  "Alexandrina Konstantinopoulos",
  "Maximilian von Hohenstaufen-Württemberg",
  "Chrysanthemum Evangelopoulos",
  "Theophrastus Bombastus Paracelsus Jr.",
];

const LONG_COMPANY_NAMES = [
  "International Business Machines Corporation Global Services Division",
  "Württemberg & Partners Advanced Consulting Group LLC",
  "Transcontinental Shipping & Logistics Enterprises International",
  "Northeastern Industrial Manufacturing Solutions Incorporated",
];

const LONG_EMAILS = [
  "bartholomew.christophersen-wainwright@enterprise-solutions-international.co.uk",
  "maximilian.von.hohenstaufen@transcontinental-logistics.enterprise.example.com",
  "alexandrina.konstantinopoulos+billing+notifications@very-long-domain-name.co",
];

const LONG_ADDRESSES = [
  "12345 Northeast Industrial Boulevard, Suite 4892-B, Springfield Heights, California 90210-8734, United States of America",
  "Apartment 4892, Building C, Tower 12, International Business District, Downtown Metropolitan Area, New York",
];

const HUGE_PRICES = [
  "$1,299,999.99",
  "€2,450,000.00",
  "¥12,345,678,900",
  "$99,999.99/month",
  "£450,000,000.00",
];

const HUGE_NUMBERS = [
  "1,234,567,890",
  "99,999,999",
  "2,450,000,001",
  "10,000,000,000",
];

const NO_SPACE_STRINGS = [
  "Supercalifragilisticexpialidocious",
  "Pneumonoultramicroscopicsilicovolcanoconiosis",
  "Antidisestablishmentarianism",
  "Floccinaucinihilipilification",
  "Honorificabilitudinitatibus",
];

const VERBOSE_LABELS = [
  "Click here to permanently and irrevocably submit this form and all associated data",
  "Save all changes and synchronize with remote servers and notify all team members",
  "View complete transaction history and download full audit trail report as PDF",
  "Expand this section to see all available configuration options and advanced settings",
  "Proceed to the next step in the multi-step verification and onboarding process",
];

const WEIRD_DATES = [
  "Wednesday, the 31st of December, 2031 at 11:59 PM (GMT+14:00)",
  "Samstag, 31. Dezember 2031, 23:59 Uhr (Mitteleuropäische Zeit)",
  "31/12/2031 23:59:59.999 UTC+14:00 (Kiribati)",
  "December 31st, 2031 — Q4 End of Year",
];

const LONG_BUTTON_LABELS = [
  "Add Selected Items to Shopping Cart and Proceed to Checkout",
  "Download Full Report (PDF, 142 pages, 48.7 MB)",
  "Send Invitation to All Selected Team Members (47)",
  "Archive All Read Notifications and Clear Badge Count",
  "Generate New API Key and Revoke All Previous Keys",
];

// ─── Utility ─────────────────────────────────────────────────────────────────

let _seed = 42;
function seededRandom(): number {
  _seed = (_seed * 1664525 + 1013904223) & 0xffffffff;
  return (_seed >>> 0) / 0xffffffff;
}

function pick<T>(arr: T[], seed?: number): T {
  const idx = Math.floor((seed ?? seededRandom()) * arr.length);
  return arr[Math.max(0, Math.min(idx, arr.length - 1))];
}

/** Reset seed so each apply run is deterministic */
export function resetSeed(): void {
  _seed = 42;
}

// ─── Role-aware picker ───────────────────────────────────────────────────────

function pickForRole(ctx: MutationContext, pools: Record<string, string[]>, fallback: string[]): string {
  switch (ctx.role) {
    case "button":
      return pick(pools.button ?? fallback);
    case "price":
      return pick(pools.price ?? fallback);
    case "date":
      return pick(pools.date ?? fallback);
    case "input-placeholder":
    case "input-value":
    case "label":
      return pick(pools.label ?? fallback);
    case "heading":
      return pick(pools.heading ?? fallback);
    case "link":
      return pick(pools.link ?? fallback);
    default:
      return pick(fallback);
  }
}

// ─── Profiles ────────────────────────────────────────────────────────────────

export const PROFILES: StressProfile[] = [
  {
    id: "long-names",
    label: "Long Names",
    description: "Replaces text with extremely long personal and company names",
    icon: "👤",
    transform(_original, ctx) {
      if (ctx.role === "price") return pick(HUGE_PRICES);
      if (ctx.role === "date") return pick(WEIRD_DATES);
      return pickForRole(ctx, {
        button: LONG_BUTTON_LABELS,
        label: LONG_NAMES,
        heading: LONG_COMPANY_NAMES,
        link: LONG_NAMES,
      }, LONG_NAMES);
    },
  },
  {
    id: "verbose",
    label: "Verbose Labels",
    description: "Replaces button/label text with wordy, long-winded copy",
    icon: "📝",
    transform(_original, ctx) {
      if (ctx.role === "price") return pick(HUGE_PRICES);
      if (ctx.role === "date") return pick(WEIRD_DATES);
      return pickForRole(ctx, {
        button: VERBOSE_LABELS,
        label: VERBOSE_LABELS,
        heading: LONG_COMPANY_NAMES,
        link: VERBOSE_LABELS,
      }, VERBOSE_LABELS);
    },
  },
  {
    id: "long-emails",
    label: "Long Emails & URLs",
    description: "Injects long email addresses and unbreakable strings",
    icon: "📧",
    transform(_original, ctx) {
      if (ctx.role === "price") return pick(HUGE_PRICES);
      if (ctx.role === "date") return pick(WEIRD_DATES);
      if (ctx.role === "button") return pick(LONG_BUTTON_LABELS);
      return pick(LONG_EMAILS);
    },
  },
  {
    id: "huge-numbers",
    label: "Huge Numbers & Prices",
    description: "Replaces numeric-looking text with large numbers and prices",
    icon: "💰",
    transform(_original, ctx) {
      if (ctx.role === "price") return pick(HUGE_PRICES);
      if (ctx.role === "date") return pick(WEIRD_DATES);
      if (ctx.role === "button") return pick(LONG_BUTTON_LABELS);
      // Even non-price text gets numbers to stress number-width assumptions
      const r = seededRandom();
      if (r < 0.4) return pick(HUGE_PRICES);
      if (r < 0.7) return pick(HUGE_NUMBERS);
      return pick(LONG_COMPANY_NAMES);
    },
  },
  {
    id: "no-spaces",
    label: "No Spaces",
    description: "Replaces text with unbreakable long words — exposes overflow",
    icon: "🧱",
    transform(_original, _ctx) {
      return pick(NO_SPACE_STRINGS);
    },
  },
  {
    id: "long-addresses",
    label: "Long Addresses",
    description: "Replaces text with verbose multi-line addresses",
    icon: "📍",
    transform(_original, ctx) {
      if (ctx.role === "price") return pick(HUGE_PRICES);
      if (ctx.role === "date") return pick(WEIRD_DATES);
      if (ctx.role === "button") return pick(LONG_BUTTON_LABELS);
      return pick(LONG_ADDRESSES);
    },
  },
  {
    id: "empty",
    label: "Empty / Missing",
    description: "Replaces text with empty strings or whitespace — exposes layout collapse",
    icon: "⬜",
    transform(_original, _ctx) {
      const r = seededRandom();
      if (r < 0.4) return "";
      if (r < 0.7) return " ";
      return "—";
    },
  },
];
