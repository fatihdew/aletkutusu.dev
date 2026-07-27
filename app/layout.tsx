import type { Metadata } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "Alet Kutusu",
  description: "Günlük hayatta ihtiyacınıza yarayacak online araçlar",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="min-h-full flex flex-col" suppressHydrationWarning={true}>
        {children}
      </body>
    </html>
  );
}
