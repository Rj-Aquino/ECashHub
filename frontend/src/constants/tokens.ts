/**
 * ECashHub — Design Tokens (TypeScript)
 *
 * Single source of truth for all design values used in React Native components.
 * Mirrors the CSS custom properties defined in `src/global.css`.
 *
 * ⚠️  When you update global.css, update this file to match.
 *     CSS variables don't work in React Native StyleSheets,
 *     so this TS file is the native-side equivalent.
 */

// ─── COLORS ──────────────────────────────────────────────────────────────── //

export const BgColors = {
  primary: "#020617", // --color-bg-primary
  secondary: "#0F172A", // --color-bg-secondary
} as const;

export const SurfaceColors = {
  default: "rgba(255, 255, 255, 0.10)", // --color-surface  (slightly lower than CSS 0.15 for native feel)
  hover: "rgba(255, 255, 255, 0.15)", // --color-surface-hover
  active: "rgba(255, 255, 255, 0.20)", // --color-surface-active
  elevated: "rgba(255, 255, 255, 0.12)", // between default and hover — for raised cards
} as const;

export const AccentColors = {
  default: "#22D3EE", // --color-accent
  hover: "#67E8F9", // --color-accent-hover
  pressed: "#0EA5E9", // --color-accent-pressed
} as const;

export const GlowColors = {
  source: "#00F0FF", // --color-glow
  opacity25: "rgba(0, 240, 255, 0.25)", // --color-glow-25
  opacity21: "rgba(0, 240, 255, 0.21)", // --color-glow-21
  opacity20: "rgba(0, 240, 255, 0.20)", // --color-glow-20
  opacity19: "rgba(0, 240, 255, 0.19)", // --color-glow-19
  opacity10: "rgba(0, 240, 255, 0.10)", // --color-glow-10
} as const;

export const SemanticColors = {
  success: "#34C759", // --color-success
  danger: "#F85050", // --color-danger
  warning: "#FFB020", // --color-warning
  info: "#22D3EE", // --color-info
} as const;

export const TextColors = {
  primary: {
    DEFAULT: "#FAFAF9",
    50: "rgba(250, 250, 249, 0.5)",
  },
  secondary: "#64748B", // --color-text-secondary
  tertiary: "rgba(255, 255, 255, 0.40)", // --color-text-tertiary
  inverse: "#020617", // --color-text-inverse
} as const;

export const ChartColors = {
  primary: "#2087D7", // --color-chart-primary
  secondary: "#2D8EFF", // --color-chart-secondary
} as const;

export const BorderColors = {
  default: "rgba(255, 255, 255, 0.10)", // --color-border
  strong: "rgba(255, 255, 255, 0.20)", // --color-border-strong
} as const;

export const Primary = {
  default: "#51A2FF",
  primary500: "#2B7FFF",
};

export const CardColor = {
  background: "rgba(29, 41, 61, 0.30)",
  border: "rgb(29, 41, 61, 0.70)",
};

export const FieldColor = {
  background: "rgba(29, 41, 61, 0.5)",
  border: "rgb(29, 41, 61, 0.70)",
};

export const TailwindColors = {
  amber: {
    DEFAULT: "#FE9A00",
    20: "rgba(254, 154, 0, 0.20)",
  },
  green: {
    DEFAULT: "#00C950",
    20: "rgba(0, 201, 80, 0.20)",
    50: "rgba(0, 201, 80, 0.50)",
  },
  red: {
    DEFAULT: "#FF6467",
    SECONDARY: "#FFA2A2",
    20: "rgba(255, 100, 103, 0.20)",
    50: "rgba(255, 100, 103, 0.50)",
  },
  blue: {
    DEFAULT: "#51A2FF",
    20: "rgba(81, 162, 255, 0.20)",
  },
  tail: {
    DEFAULT: "#00BBA7",
    20: "rgba(0, 187, 167, 0.20)",
  },
};

// ─── TYPOGRAPHY ──────────────────────────────────────────────────────────── //

export const FontSize = {
  hero: 48, // --text-hero
  pageHeader: 24, // --text-page-header
  brand: 16, // --text-brand
  cardMetric: 18, // --text-card-metric
  sectionHeader: 14, // --text-section-header
  body: 14, // --text-body
  data: 14, // --text-data
  label: 12, // --text-label
  subtext: 11, // --text-subtext
  chartLabel: 11, // --text-chart-label
  nav: 10, // --text-nav
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xl5: 48,
} as const;

export const FontWeight = {
  regular: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
  extrabold: "800" as const,
};

// ─── SPACING ─────────────────────────────────────────────────────────────── //

export const Space = {
  xs: 4, // --space-xs
  sm: 8, // --space-sm
  md: 12, // --space-md
  lg: 16, // --space-lg
  xl: 20, // --space-xl
  "2xl": 24, // --space-2xl
  "3xl": 32, // --space-3xl
  "4xl": 40, // --space-4xl
  "5xl": 48, // --space-5xl
} as const;

// ─── BORDER RADIUS ───────────────────────────────────────────────────────── //

export const Radius = {
  sm: 6, // --radius-sm
  md: 10, // --radius-md
  lg: 14, // --radius-lg
  xl: 18, // --radius-xl
  "2xl": 24, // --radius-2xl
  full: 9999, // --radius-full
} as const;

// ─── SEMANTIC TOAST BACKGROUNDS ──────────────────────────────────────────── //
// Derived from SemanticColors — dark-tinted backgrounds for toast containers.

export const ToastBgColors = {
  success: "#0D2818",
  error: "#2D0A0A",
  warning: "#2D1F00",
  info: "#0A1A2D",
} as const;
