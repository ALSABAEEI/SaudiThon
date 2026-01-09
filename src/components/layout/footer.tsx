'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Rocket, Github, Twitter, Linkedin } from 'lucide-react'

export function Footer() {
  const t = useTranslations('footer')
  const tCommon = useTranslations('common')

  const footerLinks = {
    platform: [
      { href: '/hackathons', labelKey: 'browseHackathons' },
      { href: '/organizations', labelKey: 'organizations' },
      { href: '/submit', labelKey: 'submitHackathon' },
    ],
    resources: [
      { href: '/about', labelKey: 'aboutUs' },
      { href: '/blog', labelKey: 'blog' },
      { href: '/faq', labelKey: 'faq' },
      { href: '/contact', labelKey: 'contactUs' },
    ],
    legal: [
      { href: '/privacy', labelKey: 'privacy' },
      { href: '/terms', labelKey: 'terms' },
    ],
  }

  return (
    <footer className="border-t bg-muted/30">
      <div className="container py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground">
                <Rocket className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold tracking-tight">SaudiThon</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t('description')}
            </p>
            <div className="flex gap-3">
              <a 
                href="https://twitter.com/saudithon" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center w-9 h-9 rounded-full bg-muted text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a 
                href="https://linkedin.com/company/saudithon" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center w-9 h-9 rounded-full bg-muted text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a 
                href="https://github.com/saudithon" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center w-9 h-9 rounded-full bg-muted text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
              >
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="font-semibold mb-4 text-foreground">{t('platform')}</h3>
            <ul className="space-y-3">
              {footerLinks.platform.map((link) => (
                <li key={link.href}>
                  <Link 
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {t(`links.${link.labelKey}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h3 className="font-semibold mb-4 text-foreground">{t('resources')}</h3>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link 
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {t(`links.${link.labelKey}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="font-semibold mb-4 text-foreground">{t('legal')}</h3>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link 
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {t(`links.${link.labelKey}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t pt-8 text-center space-y-2 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} SaudiThon. {t('copyright')}</p>
          <p>{t('madeWith')} ❤️ {t('inSaudi')} 🇸🇦</p>
        </div>
      </div>
    </footer>
  )
}
