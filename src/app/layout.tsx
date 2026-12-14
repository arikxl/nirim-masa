import type { Metadata } from "next";
import { Heebo, IBM_Plex_Mono, Rubik } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { heIL } from "@clerk/localizations";
import { isClerkConfigured } from "@/lib/clerk-config";
import { isConvexConfigured } from "@/lib/convex-config";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import "./globals.css";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-heebo",
  display: "swap",
});

const rubik = Rubik({
  subsets: ["hebrew", "latin"],
  weight: ["600", "700", "800"],
  variable: "--font-rubik",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "מסע ניצן נירים — חינוך, שטח וקהילה",
  description:
    "הבית של תוכנית המסעות בניצן נירים",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const clerkReady = isClerkConfigured();
  const convexReady = isConvexConfigured();
  const convexUrl = convexReady
    ? process.env.NEXT_PUBLIC_CONVEX_URL
    : undefined;

  const content = (
    <html
      lang="he"
      dir="rtl"
      className={`${heebo.variable} ${rubik.variable} ${ibmPlexMono.variable}`}
    >
      <body className="bg-surface text-on-surface font-body antialiased selection:bg-on-primary-container selection:text-primary">
        <ConvexClientProvider convexUrl={convexUrl} isClerkReady={clerkReady}>
          {children}
        </ConvexClientProvider>
      </body>
    </html>
  );

  if (!clerkReady) {
    return content;
  }

  return <ClerkProvider localization={heIL}>{content}</ClerkProvider>;
}
