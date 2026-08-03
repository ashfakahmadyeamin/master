import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Playfair_Display, Work_Sans, IBM_Plex_Mono } from 'next/font/google';
import { SITE } from '@/lib/constants/site';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { SmoothScrollProvider } from '@/components/providers/smooth-scroll-provider';
import { CustomCursor } from '@/components/interaction/custom-cursor';
import { AuthProvider } from '@/components/providers/auth-provider';
import { CookieConsent } from '@/components/interaction/cookie-consent';
import { TopLoadingBar } from '@/components/interaction/top-loading-bar';
import { Analytics } from '@/components/providers/analytics';
import { RestaurantJsonLd } from '@/components/seo/restaurant-jsonld';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});
const workSans = Work_Sans({
  subsets: ['latin'],
  variable: '--font-work-sans',
  display: 'swap',
});
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8F2E4' },
    { media: '(prefers-color-scheme: dark)', color: '#0B1F3B' },
  ],
};

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.meaning,
  keywords: ['Ukrainian food', 'East Village', 'borshcht', 'varenyky', 'Streecha', 'New York restaurant', 'Ukrainian cuisine'],
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  publisher: SITE.name,
  openGraph: {
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.meaning,
    url: 'https://streecha.example.com',
    siteName: SITE.name,
    locale: 'en_US',
    type: 'website',
  },
  metadataBase: new URL('https://streecha.example.com'),
  twitter: {
    card: 'summary_large_image',
    title: SITE.name,
    description: SITE.meaning,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: '/',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${playfair.variable} ${workSans.variable} ${plexMono.variable}`}>
      <head>
        <RestaurantJsonLd />
      </head>
      <body className="font-sans antialiased">
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <TopLoadingBar />
            <SmoothScrollProvider>
              <CustomCursor />
              {children}
              <CookieConsent />
              <Analytics />
            </SmoothScrollProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
