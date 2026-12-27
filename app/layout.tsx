import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = { title: "Zomato Lite | Ludhiana Burrito", description: "Read and share reviews of Ludhiana Burrito." };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>
    <header className="site-header"><div className="site-header-inner">
      <Link href="/" className="brand" aria-label="Zomato Lite home">zomato<span className="brand-lite">lite</span></Link>
      <span className="text-xs text-[#716f65]">Restaurant reviews</span>
    </div></header>
    <main className="main-shell">{children}</main>
  </body></html>;
}
