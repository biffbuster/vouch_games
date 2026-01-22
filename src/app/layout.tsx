import type { Metadata } from "next";
import "./globals.css";
import { ConditionalLayout } from "@/components/layout/ConditionalLayout";
import { PrivyProvider } from "@/components/providers/PrivyProvider";

export const metadata: Metadata = {
  title: "Clout Cup - Weekly Reputation Game",
  description: "Clout Cup is a weekly reputation game where credibility is earned, ranked, and reset. Ethos Influencers compete in live cycles based on how they show up.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background antialiased" style={{ fontFamily: "'IBM Plex Sans', system-ui, sans-serif" }}>
        <PrivyProvider>
          <ConditionalLayout>{children}</ConditionalLayout>
        </PrivyProvider>
      </body>
    </html>
  );
}
