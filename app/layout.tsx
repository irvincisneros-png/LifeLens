import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import "@fontsource-variable/lexend";
import { AppShell } from "@/src/components/AppShell";
import "./globals.css";
import "./overhaul.css";
import "./gameplay.css";
import "./gameplay-shell.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  const origin = new URL(`${protocol}://${host}`);
  const description = "Play detailed visual mini-games for MRS GREN and the importance of classification, then explore the LifeLens Year 7 science roadmap.";

  return {
    metadataBase: origin,
    title: {
      default: "LifeLens | Year 7 science",
      template: "%s | LifeLens",
    },
    description,
    applicationName: "LifeLens",
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    },
    openGraph: {
      type: "website",
      url: origin,
      siteName: "LifeLens",
      title: "LifeLens · Visual Year 7 science mini-games",
      description,
      images: [{ url: new URL("/og-lifelens-mrs-gren.png", origin), width: 1672, height: 941, alt: "LifeLens MRS GREN: Signs of Life mini-game" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "LifeLens · Visual Year 7 science mini-games",
      description,
      images: [new URL("/og-lifelens-mrs-gren.png", origin)],
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d5c4f",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-AU">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
