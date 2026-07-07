import { Inter } from "next/font/google";
import "./globals.css";
// 1. Impor Google Analytics pengganti Vercel
import { GoogleAnalytics } from "@next/third-parties/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Affiliate Hub Milikku",
  description: "Kumpulan rekomendasi produk terbaik",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        {/* 2. Pasang Radar Google Analytics di sini */}
        <GoogleAnalytics gaId="G-4KM1HKNVMN" />
      </body>
    </html>
  );
}
