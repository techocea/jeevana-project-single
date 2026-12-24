import type {Metadata} from "next";
import {Newsreader, Inter, Noto_Sans_Sinhala, Noto_Sans_Tamil} from "next/font/google";
import {NextIntlClientProvider} from "next-intl";
import {getLocale, getMessages} from "next-intl/server";
import "@/app/globals.css";

const newsReader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const notoSinhala = Noto_Sans_Sinhala({
  variable: "--font-noto-sinhala",
  subsets: ["sinhala"],
  display: "swap",
  preload: false,
});

const notoTamil = Noto_Sans_Tamil({
  variable: "--font-noto-tamil",
  subsets: ["tamil"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Jeevana Matrimony | Find Your Life Partner & Matrimonial Ads",
  description:
      "Register on Jeevana, the trusted matrimonial ad portal. Browse verified profiles, connect with compatible matches, and find your life partner today",
};

export default async function RootLayout({
                                           children,
                                         }: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
      <html
          lang={locale}
          suppressHydrationWarning
          className={`${newsReader.variable} ${inter.variable} ${notoSinhala.variable} ${notoTamil.variable} h-full antialiased`}
      >
      <body className="min-h-full flex flex-col">
      <NextIntlClientProvider locale={locale} messages={messages}>
        {children}
      </NextIntlClientProvider>
      </body>
      </html>
  );
}