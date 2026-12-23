import type { Metadata } from "next";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter-tight/latin-500.css";
import "@fontsource/inter-tight/latin-600.css";
import "@fontsource/inter-tight/latin-700.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "lenis/dist/lenis.css";
import "../index.css";
import "./studio.css";
import "./portfolio.css";
import { Providers } from "./providers";

const title = "Prince Kumar Singh — Full-stack Developer & ByteWolf Founder";
const description = "Explore Prince Kumar Singh’s work at ByteWolf, from websites and Flutter apps to browser extensions and AI automation.";
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (domain ? `https://${domain}` : "http://localhost:3000")),
  title,
  description,
  authors: [{ name: "Prince Kumar Singh" }],
  icons: { icon: "/wolf.png" },
  openGraph: { type: "website", title, description, images: ["/bytewolf-social.jpg"] },
  twitter: { card: "summary_large_image", title, description, images: ["/bytewolf-social.jpg"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body id="top">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
