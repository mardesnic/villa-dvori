import type { AbstractIntlMessages } from 'next-intl';
import { EB_Garamond, Josefin_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import Navigation from './Navigation';
import Footer from './Footer';
import { WhatsAppFloatingButton } from './WhatsApp';
import Analytics from './Analytics';
import LanguageSuggest from './LanguageSuggest';

const josefin = Josefin_Sans({
  variable: '--font-josefin',
  subsets: ['latin'],
  weight: ['300', '400', '600'],
});

const garamond = EB_Garamond({
  variable: '--font-garamond',
  subsets: ['latin'],
  weight: ['400', '500'],
});

export default function PageShell({
  children,
  locale,
  messages,
}: {
  children: React.ReactNode;
  locale: string;
  messages: AbstractIntlMessages;
}) {
  return (
    <html
      lang={locale}
      data-scroll-behavior='smooth'
      className={`${josefin.variable} ${garamond.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel='preload'
          href='/images/hero.webp'
          as='image'
          type='image/webp'
        />
      </head>
      <body suppressHydrationWarning>
        <NextIntlClientProvider messages={messages}>
          <Navigation />
          <LanguageSuggest />
          {children}
          <Footer />
          <WhatsAppFloatingButton />
          <Analytics />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
