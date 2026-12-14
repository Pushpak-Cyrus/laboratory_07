import type { Metadata } from "next";
import "./globals.css";
import "./profile.css";
import "./polish.css";
import "./project-card.css";
import "./arc-pages.css";
import "./arc-overview.css";
import "./arc-visuals.css";
import "./audit.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://laboratory-07.vercel.app"),
  title: "LABORATORY_07 — THE EXPERIMENT",
  description: "A personal research field station documenting experiments, evidence, and the questions that connect them.",
  openGraph: {
    title: "LABORATORY_07 — THE EXPERIMENT",
    description: "A personal research field station documenting experiments, evidence, and the questions that connect them.",
    siteName: "LABORATORY_07",
    type: "website",
    images: [{ url: "/og-laboratory.png", width: 1200, height: 630, alt: "LABORATORY_07 — Not a portfolio. A field station." }],
  },
  twitter: { card: "summary_large_image", title: "LABORATORY_07 — THE EXPERIMENT", description: "A personal research field station documenting experiments, evidence, and the questions that connect them.", images: ["/og-laboratory.png"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
