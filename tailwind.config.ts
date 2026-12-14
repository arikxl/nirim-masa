import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-heebo)", "system-ui", "sans-serif"],
        display: ["var(--font-rubik)", "var(--font-heebo)", "sans-serif"],
        headline: ["var(--font-rubik)", "var(--font-heebo)", "sans-serif"],
        title: ["var(--font-heebo)", "system-ui", "sans-serif"],
        body: ["var(--font-heebo)", "system-ui", "sans-serif"],
        label: ["var(--font-heebo)", "system-ui", "sans-serif"],
        mono: ["var(--font-ibm-plex-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        // Stitch Social Trail Feed Design System Tokens
        primary: "#065F46",
        "on-primary": "#FFFFFF",
        "primary-container": "#047857",
        "on-primary-container": "#D1FAE5",
        secondary: "#BE123C",
        "on-secondary": "#FFFFFF",
        "secondary-container": "#FFE4E6",
        "on-secondary-container": "#881337",
        tertiary: "#B45309",
        "on-tertiary": "#FFFFFF",
        error: "#BA1A1A",
        "on-error": "#FFFFFF",
        "error-container": "#FFDAD6",
        "on-error-container": "#93000A",
        background: "#FAFAFA",
        "on-background": "#18181B",
        surface: "#FAFAFA",
        "surface-dim": "#E4E4E7",
        "surface-container-lowest": "#FFFFFF",
        "surface-container-low": "#F4F4F5",
        "surface-container": "#F4F4F5",
        "surface-container-high": "#E4E4E7",
        "surface-container-highest": "#D4D4D8",
        "on-surface": "#18181B",
        "on-surface-variant": "#52525B",
        outline: "#71717A",
        "outline-variant": "#E4E4E7",
        "inverse-surface": "#18181B",
        "inverse-on-surface": "#FAFAFA",

        // Legacy aliases aligned to the Stitch forest-emerald & neutral surface palette
        brand: {
          50: "#ECFDF5",
          100: "#D1FAE5",
          200: "#A7F3D0",
          300: "#6EE7B7",
          400: "#34D399",
          500: "#10B981",
          600: "#059669",
          700: "#065F46",
          800: "#047857",
          900: "#064E3B",
          950: "#022C22",
        },
        sand: {
          50: "#FAFAFA",
          100: "#F4F4F5",
          200: "#E4E4E7",
          300: "#D4D4D8",
          400: "#A1A1AA",
          500: "#71717A",
        },
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "40px",
        "page-margin": "24px",
      },
      fontSize: {
        "display-lg": [
          "44px",
          { lineHeight: "50px", letterSpacing: "-0.5px", fontWeight: "800" },
        ],
        "display-lg-mobile": [
          "30px",
          { lineHeight: "36px", letterSpacing: "-0.25px", fontWeight: "800" },
        ],
        "headline-lg": [
          "30px",
          { lineHeight: "36px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "headline-lg-mobile": [
          "24px",
          { lineHeight: "30px", letterSpacing: "0px", fontWeight: "700" },
        ],
        "headline-md": [
          "22px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "700" },
        ],
        "title-lg": [
          "18px",
          { lineHeight: "26px", letterSpacing: "0px", fontWeight: "700" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "body-lg": [
          "17px",
          { lineHeight: "26px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "15px",
          { lineHeight: "22px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "mono-md": [
          "24px",
          { lineHeight: "30px", letterSpacing: "-0.5px", fontWeight: "600" },
        ],
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "250ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
