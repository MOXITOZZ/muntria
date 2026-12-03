
import type { Metadata } from "next";
import { LanguageProvider } from "./i18n/LanguageProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "MUNTRIA — The Future of Diplomacy",
  description: "Global Model United Nations Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
