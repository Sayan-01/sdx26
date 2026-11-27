import type { Metadata } from "next";
import { Geist, Geist_Mono, Google_Sans, Poppins } from "next/font/google";
import "./globals.css";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";
import { SessionProvider } from "next-auth/react";
import { auth } from "../../auth";
import { Analytics } from "@vercel/analytics/next"

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const main = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://sdx26.vercel.app"),

  title: "SDX26 | Client Collaboration Workspace",

  description: "The client collaboration workspace for agencies. Manage projects, clients, milestones, files, payments, and communication in one organized workspace.",

  applicationName: "SDX26",

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://sdx26.vercel.app",
    siteName: "SDX26",
    title: "SDX26 | Client Collaboration Workspace",
    description: "The client collaboration workspace for agencies. Manage projects, clients, milestones, files, payments, and communication in one organized workspace.",
    images: [
      {
        url: "/og-image.png",
        width: 1254,
        height: 1254,
        alt: "SDX26 - Client Collaboration Workspace",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "SDX26 | Client Collaboration Workspace",
    description: "The client collaboration workspace for agencies. Manage projects, clients, milestones, files, payments, and communication in one organized workspace.",
    images: ["/og-image.png"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html
      lang="en"
      className="dark"
    >
      <body
        className={` scroll-smooth w-full overflow-auto antialiased box selection_color bg-zinc-950 ${main.className} ${geistMono.variable}`}
        cz-shortcut-listen="true"
      >
        <NextTopLoader
          color="#ffffff"
          height={2}
          showSpinner={false}
        />
        <SessionProvider session={session}>{children}</SessionProvider> <Toaster />
      <Analytics />
      </body>
    </html>
  );
}