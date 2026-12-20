import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { siteDescription, siteName, siteTitle, siteUrl } from "@/utils/site";

// Turkish İ, Ş and Ğ live in latin-ext, so it is preloaded along with latin.
const inter = Inter({
    subsets: ["latin", "latin-ext"],
    variable: "--font-inter",
    display: "swap",
});

// The canonical URL is set per page: a canonical here would be inherited by
// every page that does not set its own and point it at the home page.
export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
        default: siteTitle,
        template: `%s | ${siteName}`,
    },
    description: siteDescription,
    applicationName: siteName,
    openGraph: {
        type: "website",
        locale: "tr_TR",
        url: "/",
        siteName,
        title: siteTitle,
        description:
            "Günlük ihtiyaçlarınız için hızlı, sade ve ücretsiz çevrimiçi araçlar.",
    },
    twitter: {
        card: "summary_large_image",
        title: siteTitle,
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
