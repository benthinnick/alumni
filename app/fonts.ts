import { Geist_Mono, Inter } from "next/font/google";
import type { CSSProperties } from "react";

type RootFontStyle = CSSProperties & Record<`--${string}`, string>;

export const fontSans = Inter({
  variable: "--font-app-sans",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const fontMono = Geist_Mono({
  variable: "--font-app-mono",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const fontRootClassName = `${fontSans.variable} ${fontMono.variable}`;

const fontRootStyleDefinition = {
  "--font-size-h2": "38px",
  "--line-height-h2": "1.16",
  "--letter-spacing-h2": "0",
} satisfies RootFontStyle;

export const fontRootStyle = fontRootStyleDefinition as CSSProperties;
