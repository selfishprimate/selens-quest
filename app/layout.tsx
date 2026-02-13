import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Selen's Quest 💕 - A Valentine's Day Game",
  description:
    "Help Selen rescue her 3 cats and find her boyfriend in this retro platformer!",
  openGraph: {
    title: "Selen's Quest 💕",
    description: "A Valentine's Day retro platformer game",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
