import type { Metadata } from "next";
import { Inter, Cinzel } from "next/font/google";
import "./globals3.css";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    display: "swap",
});

const cinzel = Cinzel({
    subsets: ["latin"],
    weight: ["600", "700", "900"],
    variable: "--font-display",
    display: "swap",
});

export const metadata: Metadata = {
    title: "aletkutusu.dev — Free Online Tools",
    description:
        "Free online tools including QR Code Generator, Financial Calculators, Password Generator, Converters and more.",
};

const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem("theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var dark = stored ? stored === "dark" : prefersDark;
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
        <html
            lang="en"
            className={`${inter.variable} ${cinzel.variable}`}
            suppressHydrationWarning
        >
        <head>
            <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        </head>
        <body>{children}</body>
        </html>
    );
}