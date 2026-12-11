import { Inter, Montserrat } from "next/font/google";

// Downloaded at build time and served from our own domain.
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
export const montserrat = Montserrat({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-montserrat", display: "swap" });
