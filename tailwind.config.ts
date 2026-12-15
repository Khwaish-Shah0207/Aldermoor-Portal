import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#FF6C48",
          hover: "#E85835",
          soft: "#FFF0EC",
        },
        cream: {
          DEFAULT: "#FFF2D8",
          soft: "#FFF9EE",
        },
        heading: {
          DEFAULT: "#6F3533",
          dark: "#562725",
          plum: "#783F3D",
        },
        body: "#666666",
        stroke: "#E2E2E2",
        surface: "#F3F3F3",
        ink: "#060606",
        navy: {
          50: "#FFF9EE",
          100: "#FFF2D8",
          200: "#F6DFD9",
          500: "#8A4947",
          600: "#783F3D",
          700: "#6F3533",
          800: "#6F3533",
          900: "#542624",
          950: "#341514",
        },
        border: "#E2E2E2",
        muted: "#F3F3F3",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        display: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        control: "10px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(111,53,51,0.04), 0 6px 20px rgba(111,53,51,0.05)",
        elevated: "0 20px 40px 0 rgba(0, 0, 0, 0.10)",
        dropdown: "0 10px 20px 0 rgba(0, 0, 0, 0.05)",
      },
      transitionTimingFunction: {
        eduvera: "cubic-bezier(0.44, 0, 0.56, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
