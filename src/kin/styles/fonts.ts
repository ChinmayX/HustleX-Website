import { Geist, Geist_Mono, Josefin_Sans } from "next/font/google";

// Kin type: Geist for everything (light weights for headlines), Geist Mono for
// labels and numbers, Josefin Sans only for the wide-tracked KIN wordmark.
// Exposed on the same CSS variables the rest of the Kin site already reads.

const sans = Geist({ subsets: ["latin"], variable: "--ff-text", display: "swap" });
const display = Geist({ subsets: ["latin"], variable: "--ff-display", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--ff-mono", display: "swap" });
const wordmark = Josefin_Sans({ subsets: ["latin"], weight: ["300", "400"], variable: "--ff-wordmark", display: "swap" });

export const kinFontVariables = `${sans.variable} ${display.variable} ${mono.variable} ${wordmark.variable}`;
