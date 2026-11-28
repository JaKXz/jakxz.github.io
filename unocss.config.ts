import transformerDirectives from "@unocss/transformer-directives";
import { defineConfig, presetAttributify, presetIcons, presetTypography, presetUno } from "unocss";

export default defineConfig({
  postprocess({ entries }) {
    const color = entries.find(([property]) => property === "color")?.[1];
    if (color !== undefined) {
      // Animate explicit utility colours; let inherited colours follow their parent.
      entries.push([
        "--theme-color-duration",
        color === "inherit" || color === "currentColor"
          ? "0s"
          : "var(--theme-transition-duration, var(--theme-interaction-duration))",
      ]);
    }
  },
  transformers: [transformerDirectives()],
  presets: [
    presetIcons({
      prefix: "i-",
      extraProperties: {
        display: "inline-block",
      },
    }),
    presetAttributify({ prefix: "uno-" }),
    presetUno({
      dark: "media",
    }),
    presetTypography(),
  ],
  theme: {
    breakpoints: {
      xs: "600px",
      sm: "768px",
      md: "1024px",
      lg: "1280px",
      xl: "1440px",
      xxl: "1680px",
      xxxl: "1960px",
    },
  },
});
