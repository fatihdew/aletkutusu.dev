import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    display: "swap",
});

export const metadata: Metadata = {
    metadataBase: new URL("https://aletkutusu.dev"),
    title: {
        default: "aletkutusu.dev — Ücretsiz Çevrimiçi Araçlar",
        template: "%s | aletkutusu.dev",
    },
    description:
        "QR kod oluşturucu, finans hesaplayıcıları, şifre oluşturucu, dönüştürücüler ve daha fazlasını içeren ücretsiz çevrimiçi araçlar.",
    alternates: {
        canonical: "/",
    },
    openGraph: {
        type: "website",
        locale: "tr_TR",
        url: "/",
        siteName: "aletkutusu.dev",
        title: "aletkutusu.dev — Ücretsiz Çevrimiçi Araçlar",
        description:
            "Günlük ihtiyaçlarınız için hızlı, sade ve ücretsiz çevrimiçi araçlar.",
    },
    twitter: {
        card: "summary_large_image",
        title: "aletkutusu.dev — Ücretsiz Çevrimiçi Araçlar",
        description:
            "Günlük ihtiyaçlarınız için hızlı, sade ve ücretsiz çevrimiçi araçlar.",
    },
    robots: {
        index: true,
        follow: true,
    },
};

const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem("theme");
    var dark = stored ? stored === "dark" : true;
    if (dark) document.documentElement.classList.add("dark");
  } catch (e) {}
})();
`;

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="tr" className={inter.variable} suppressHydrationWarning>
        <head>
            <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        </head>
        <body>{children}</body>
        </html>
    );
}
