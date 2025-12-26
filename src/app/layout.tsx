import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { UserTrackingProvider } from "@/context/userTrackingContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Authenticity - Real reviews from real users.",
  description:
    "Authenticity is a trusted review platform where real users share honest product reviews. Discover genuine opinions and make confident decisions.",
  keywords:
    "authentic reviews, real user reviews, product reviews, trusted reviews, authenticity platform",
  authors: [{ name: "Authenticity" }],
  openGraph: {
    title: "Authenticity - Real Users, Real Reviews",
    description:
      "A platform for authentic users to share real and honest product reviews you can trust.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn">
      <body className={inter.className}>
        <UserTrackingProvider>{children}</UserTrackingProvider>
      </body>
    </html>
  );
}
