import type { Metadata } from "next";
import { headers } from "next/headers";
import Script from "next/script";
import { Poppins, Jost } from "next/font/google";
import { isStagingSite } from "@/lib/seo-metadata";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-futura",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://mingpromo.com"),
  title: "MING Promotion | OOH Media Solutions",
  description: "PT Mitra Inovasi Gemilang - Leading Out-of-Home (OOH) advertising company in Indonesia. Videotron, Mobile LED, Billboard, and more.",
  keywords: ["OOH", "Advertising", "Videotron", "Mobile LED", "Billboard", "Indonesia", "MING Promotion"],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerList = await headers();
  const htmlLang = headerList.get("x-ming-locale") === "id" ? "id" : "en";
  const gtmId = (process.env.NEXT_PUBLIC_GTM_ID || "GTM-TLRB3DT").trim();
  const enableGtm = Boolean(gtmId) && !isStagingSite();

  return (
    <html lang={htmlLang} className={`${poppins.variable} ${jost.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        {enableGtm && (
          <>
            <Script id="google-tag-manager" strategy="afterInteractive">
              {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`}
            </Script>
            <noscript>
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`}
                height="0"
                width="0"
                style={{ display: "none", visibility: "hidden" }}
              />
            </noscript>
          </>
        )}
        {children}
      </body>
    </html>
  );
}
