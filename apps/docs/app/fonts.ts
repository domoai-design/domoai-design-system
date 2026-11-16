import { Host_Grotesk, Instrument_Serif, Roboto_Mono } from "next/font/google";

/** 设计系统字体（Figma typography/font-family/*）。变量名与 @domoai/tokens 中的 --font-*-loaded 对应。 */
export const fontSans = Host_Grotesk({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-sans-loaded", display: "swap" });
export const fontDisplay = Instrument_Serif({ subsets: ["latin"], weight: ["400"], variable: "--font-display-loaded", display: "swap" });
export const fontMono = Roboto_Mono({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-mono-loaded", display: "swap" });

export const fontVariables = `${fontSans.variable} ${fontDisplay.variable} ${fontMono.variable}`;
