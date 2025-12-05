import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "../providers";

export const metadata: Metadata = {
  title: "Pixel Apocalypse - 100x100 NFT Canvas",
  description: "Mint your pixel on the blockchain",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
