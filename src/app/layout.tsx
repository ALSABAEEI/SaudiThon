import type { Metadata, Viewport } from 'next'
import { Inter, Noto_Sans_Arabic } from 'next/font/google'
import './globals.css'
import { auth } from '@/lib/auth'
import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getLocale } from 'next-intl/server'

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const notoArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  display: 'swap',
  variable: '--font-arabic',
})

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://saudithon.com'

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'SaudiThon - Discover Hackathons in Saudi Arabia',
    template: '%s | SaudiThon',
  },
  description: 'Discover hackathons and tech competitions across Saudi Arabia and the GCC region. Find your next challenge, connect with organizations, and showcase your skills.',
  keywords: [
    'hackathon',
    'Saudi Arabia',
    'tech competition',
    'coding',
    'developers',
    'GCC',
    'MENA',
    'Vision 2030',
    'innovation',
    'startup',
    'technology',
    'programming',
    'AI hackathon',
    'fintech',
    'Riyadh',
    'Jeddah',
    'NEOM',
  ],
  authors: [{ name: 'SaudiThon', url: baseUrl }],
  creator: 'SaudiThon',
  publisher: 'SaudiThon',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'ar_SA',
    url: baseUrl,
    siteName: 'SaudiThon',
    title: 'SaudiThon - Discover Hackathons in Saudi Arabia',
    description: 'Discover hackathons and tech competitions across Saudi Arabia and the GCC region. Join the innovation movement.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'SaudiThon - Saudi Arabia\'s Premier Hackathon Platform',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@saudithon',
    creator: '@saudithon',
    title: 'SaudiThon - Discover Hackathons in Saudi Arabia',
    description: 'Discover hackathons and tech competitions across Saudi Arabia and the GCC region.',
    images: {
      url: '/og-image.png',
      alt: 'SaudiThon - Saudi Arabia\'s Premier Hackathon Platform',
    },
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: baseUrl,
    types: {
      'application/rss+xml': `${baseUrl}/feed.xml`,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.json',
  category: 'technology',
  classification: 'Hackathon Platform',
  other: {
    'msapplication-TileColor': '#6366f1',
    'google-site-verification': process.env.GOOGLE_SITE_VERIFICATION || '',
  },
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  const locale = await getLocale()
  const messages = await getMessages()
  const isRTL = locale === 'ar'

  // JSON-LD structured data for the website
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'SaudiThon',
    description: 'Discover hackathons and tech competitions across Saudi Arabia and the GCC region.',
    url: baseUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/hackathons?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'SaudiThon',
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    sameAs: [
      'https://twitter.com/saudithon',
      'https://linkedin.com/company/saudithon',
      'https://github.com/saudithon',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'contact@saudithon.com',
      availableLanguage: ['English', 'Arabic'],
    },
  }

  return (
    <html lang={locale} dir={isRTL ? 'rtl' : 'ltr'} suppressHydrationWarning className={`${inter.variable} ${notoArabic.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <link rel="alternate" type="application/rss+xml" title="SaudiThon RSS Feed" href="/feed.xml" />
      </head>
      <body className={isRTL ? 'font-arabic' : inter.className}>
        <NextIntlClientProvider messages={messages}>
          <div className="relative flex min-h-screen flex-col">
            <Navbar user={session?.user} locale={locale} />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
