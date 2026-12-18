import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import ConvexClientProvider from "./ConvexClientProvider";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "FreeGym — Free Gym For All",
  description:
    "تطبيقك المجاني لتنظيم تمارينك، متابعة التقويم الشهري، ومشاهدة شرح التمارين بالفيديو | Free bilingual workout tracker & calendar.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "FreeGym",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="ar" dir="rtl" className="dark">
        <body
          className={`${cairo.className} bg-zinc-950 text-zinc-100 antialiased min-h-screen`}
        >
          <ConvexClientProvider>{children}</ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}