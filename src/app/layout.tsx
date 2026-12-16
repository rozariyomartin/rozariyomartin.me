import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { IDENTITY } from "@/data/content";
import "./globals.css";

const display = Archivo({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["wdth"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://rozariyomartin.xyz"),
  title: {
    default: `${IDENTITY.name} — Offensive Security`,
    template: `%s · ${IDENTITY.shortName}`,
  },
  description:
    "Offensive security practitioner working across web application security, " +
    "network and memory forensics, applied cryptography, and CTF challenge " +
    "design. Co-founder of Team Hunter.",
  authors: [{ name: IDENTITY.name }],
  creator: IDENTITY.name,
  keywords: [
    "offensive security",
    "penetration testing",
    "web application security",
    "digital forensics",
    "CTF",
    "application security",
    "Team Hunter",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://rozariyomartin.xyz",
    siteName: IDENTITY.name,
    title: `${IDENTITY.name} — Offensive Security`,
    description:
      "Breaks web applications on purpose, then writes the tooling to do it faster.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${IDENTITY.name} — Offensive Security`,
    description:
      "Breaks web applications on purpose, then writes the tooling to do it faster.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#08090A",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The blocking script in page.tsx adds `js` to <html> before React
      // hydrates, which is exactly what suppressHydrationWarning is for.
      suppressHydrationWarning
      className={`${display.variable} ${mono.variable}`}
    >
      <head>
        {/* Runs before first paint so reveal-animated content never flashes
            visible. Lives in <head> so React does not have to reconcile a
            class it did not render. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js')`,
          }}
        />
        <link rel="preconnect" href="https://github.com" />
      </head>
      <body>{children}</body>
    </html>
  );
}
