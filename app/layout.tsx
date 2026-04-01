import { ReactNode } from "react";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">
        <Providers>
          <Navbar />
          {/* pt-20 (padding-top) ensures content starts below the fixed navbar */}
          <main className="min-h-screen pt-4">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
