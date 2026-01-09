'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { 
  Menu, 
  X, 
  Rocket, 
  Search,
  LogIn,
  UserPlus,
  LayoutDashboard,
  LogOut,
  User,
  Building2,
  Bookmark,
  Settings,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LanguageSwitcher } from '@/components/language-switcher'

interface NavbarProps {
  user?: {
    id: string
    name: string | null
    email: string
    image: string | null
    role: 'USER' | 'ORG' | 'ADMIN'
  } | null
  locale?: string
}

export function Navbar({ user, locale = 'en' }: NavbarProps) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const t = useTranslations('common')

  const publicLinks = [
    { href: '/hackathons', label: t('hackathons') },
    { href: '/about', label: t('about') },
    { href: '/contact', label: t('contact') },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
      <nav className="container flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground">
            <Rocket className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">{locale === 'ar' ? 'سعوديثون' : 'SaudiThon'}</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex md:items-center md:gap-1">
          {publicLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "px-4 py-2 rounded-md text-sm font-medium transition-all duration-200",
                pathname === link.href 
                  ? "text-primary bg-primary/5" 
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden md:flex md:items-center md:gap-2">
          <LanguageSwitcher currentLocale={locale} />
          
          <Link href="/hackathons">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-muted">
              <Search className="h-4 w-4" />
            </Button>
          </Link>
          
          <div className="w-px h-6 bg-border mx-1" />

          {user ? (
            <div className="relative">
              <Button
                variant="ghost"
                className="gap-2"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
              >
                {user.image ? (
                  <img 
                    src={user.image} 
                    alt={user.name || ''} 
                    className="h-6 w-6 rounded-full"
                  />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                    {user.name?.charAt(0) || user.email.charAt(0)}
                  </div>
                )}
                <span className="max-w-[100px] truncate">
                  {user.name || user.email}
                </span>
              </Button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-md border bg-popover p-1 shadow-lg">
                  <div className="px-2 py-1.5 text-sm text-muted-foreground border-b mb-1">
                    {user.email}
                  </div>
                  
                  <Link
                    href="/bookmarks"
                    className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Bookmark className="h-4 w-4" />
                    Saved Hackathons
                  </Link>
                  
                  {(user.role === 'ORG' || user.role === 'ADMIN') && (
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>
                  )}
                  
                  {user.role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Building2 className="h-4 w-4" />
                      Admin Panel
                    </Link>
                  )}
                  
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </Link>
                  
                  <div className="border-t mt-1 pt-1">
                    <Link
                      href="/api/auth/signout"
                      className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-destructive hover:bg-accent"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm" className="font-medium">
                  <LogIn className="h-4 w-4 me-2" />
                  {t('signIn')}
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="font-medium shadow-sm">
                  <UserPlus className="h-4 w-4 me-2" />
                  {t('signUp')}
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </Button>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t md:hidden">
          <div className="container py-4 space-y-4">
            {publicLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "block py-2 text-sm font-medium",
                  pathname === link.href 
                    ? "text-primary" 
                    : "text-muted-foreground"
                )}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            
            <div className="border-t pt-4 flex flex-col gap-2">
              {user ? (
                <>
                  <Link href="/bookmarks" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      <Bookmark className="h-4 w-4 mr-2" />
                      Saved Hackathons
                    </Button>
                  </Link>
                  {(user.role === 'ORG' || user.role === 'ADMIN') && (
                    <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start">
                        <LayoutDashboard className="h-4 w-4 mr-2" />
                        Dashboard
                      </Button>
                    </Link>
                  )}
                  <Link href="/api/auth/signout" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start text-destructive">
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
