'use client';

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import logo from "@/srs/image/logo.jpg";
import AuthHeader from "../components/AuthHeader";
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { LanguageProvider, useLanguage } from "../lib/language-context";
import { CookieConsentProvider, useCookieConsent } from "../lib/cookie-consent";
import CookieBanner from "../components/CookieBanner";
import "./globals.css";
import ClientLayout from "./layout.client";

function HeaderComponent() {
  const { t, language } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [applicationsOpen, setApplicationsOpen] = useState(true);

  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
    fetch(`${apiBase}/settings`, { method: "GET", headers: { "Content-Type": "application/json" } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.applications_open === "boolean") {
          setApplicationsOpen(data.applications_open);
        }
      })
      .catch(() => {});
  }, []);
  
  return (
    <header className="sticky top-0 z-50 glass-nav">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-2">
          {/* Left: Logo + System Name */}
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 hover:opacity-90 transition-opacity shrink-0">
            <Image
              src={logo}
              alt="Oromia Science & Technology Authority seal"
              className="h-9 w-9 rounded object-cover border border-border flex-shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-semibold text-foreground tracking-tight text-base leading-none">
                OSTA
              </span>
              <span className="hidden sm:block text-muted-foreground text-xs mt-0.5 leading-none">
                {t('portalName')}
              </span>
            </div>
          </Link>

          {/* Center: Desktop Navigation Links */}
          <NavigationLinks />

          {/* Right: Language + Login/Status + Mobile Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector />
            <AuthHeader />
            <button 
              type="button"
              className="md:hidden inline-flex items-center justify-center min-h-[40px] min-w-[40px] -mr-1 text-foreground hover:bg-muted rounded-md transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile menu"
              aria-expanded={isMobileMenuOpen}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-background border-b border-border shadow-lg">
          <div className="px-4 py-5 space-y-4">
            <nav className="flex flex-col space-y-1">
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="flex min-h-[44px] items-center rounded-md px-2 text-foreground font-medium hover:bg-muted transition-colors">{t('home')}</Link>
              <Link href="/track" onClick={() => setIsMobileMenuOpen(false)} className="flex min-h-[44px] items-center rounded-md px-2 text-foreground font-medium hover:bg-muted transition-colors">{t('trackApplication')}</Link>
              <Link href="/announcements" onClick={() => setIsMobileMenuOpen(false)} className="flex min-h-[44px] items-center rounded-md px-2 text-foreground font-medium hover:bg-muted transition-colors">{t('announcements')}</Link>
              <Link href="/faq" onClick={() => setIsMobileMenuOpen(false)} className="flex min-h-[44px] items-center rounded-md px-2 text-foreground font-medium hover:bg-muted transition-colors">{t('faq')}</Link>
              <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="flex min-h-[44px] items-center rounded-md px-2 text-foreground font-medium hover:bg-muted transition-colors">{t('contact')}</Link>
            </nav>
            <div className="pt-4 border-t border-border flex flex-col items-start gap-3">
              {applicationsOpen ? (
                <Link href="/apply" onClick={() => setIsMobileMenuOpen(false)} className="w-fit min-h-[48px] inline-flex items-center justify-center rounded-md bg-primary px-6 text-primary-foreground font-medium hover:bg-primary-hover transition-colors">{t('applyNow')}</Link>
              ) : (
                <button type="button" disabled aria-disabled="true" className="w-fit min-h-[48px] inline-flex items-center justify-center rounded-md border border-border bg-muted px-6 text-muted-foreground font-medium cursor-not-allowed opacity-70">
                  {t('applicationsClosed')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function NavigationLinks() {
  const { t } = useLanguage();
  
  return (
    <nav className="hidden md:flex items-center justify-center gap-6 lg:gap-8 text-sm font-medium text-muted-foreground">
      <Link href="/" className="hover:text-foreground transition-colors whitespace-nowrap">{t('home')}</Link>
      <Link href="/track" className="hover:text-foreground transition-colors whitespace-nowrap">{t('trackApplication')}</Link>
      <Link href="/announcements" className="hover:text-foreground transition-colors whitespace-nowrap">{t('announcements')}</Link>
      <Link href="/faq" className="hover:text-foreground transition-colors whitespace-nowrap">{t('faq')}</Link>
      <Link href="/contact" className="hover:text-foreground transition-colors whitespace-nowrap">{t('contact')}</Link>
    </nav>
  );
}

function LanguageSelector() {
  const { language, setLanguage } = useLanguage();
  
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <svg className="w-4 h-4 text-muted-foreground hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path>
      </svg>
      <label htmlFor="lang" className="sr-only">Language</label>
      <select 
        id="lang" 
        name="lang" 
        value={language}
        onChange={(e) => setLanguage(e.target.value as any)}
        className="min-h-[40px] border border-border rounded-md px-2 py-1.5 text-xs sm:text-sm bg-card text-foreground min-w-0 max-w-[116px] sm:max-w-none focus:border-primary focus:outline-none transition-colors"
      >
        <option value="en">English</option>
        <option value="am">አማርኛ</option>
        <option value="om">Afaan Oromoo</option>
      </select>
    </div>
  );
}

function FooterComponent() {
  const { t } = useLanguage();
  const { openPreferences } = useCookieConsent();
  
  return (
    <footer className="border-t border-border bg-background mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand & Address */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Image src={logo} alt="OSTA Logo" className="h-10 w-10 rounded shadow-sm object-cover" />
              <span className="font-bold text-foreground text-lg tracking-tight">OSTA</span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {t('footerTagline')}
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                {t('footerLocation')}
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-5 h-5 text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                +251-91836-5217
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-5 h-5 text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                contact@osta.gov.et
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-foreground mb-6">{t('quickLinks')}</h3>
            <ul className="space-y-4">
              <li><Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('home')}</Link></li>
              <li><Link href="/apply" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('applyNow')}</Link></li>
              <li><Link href="/track" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('trackApplication')}</Link></li>
              <li><Link href="/announcements" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('announcements')}</Link></li>
              <li><Link href="/faq" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('faq')}</Link></li>
            </ul>
          </div>

          {/* Legal & Auth */}
          <div>
            <h3 className="font-semibold text-foreground mb-6">{t('resources')}</h3>
            <ul className="space-y-4">
              <li><Link href="/login" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('login')}</Link></li>
              <li><Link href="/register" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('register')}</Link></li>
              <li><Link href="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('termsAndConditions')}</Link></li>
              <li><Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('privacyPolicy')}</Link></li>
              <li>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors text-left"
                >
                  {t('cookiePreferences')}
                </button>
              </li>
            </ul>
          </div>

          {/* Institutional / Social */}
          <div>
            <h3 className="font-semibold text-foreground mb-6">{t('connectWithUs')}</h3>
            <div className="flex gap-3 mb-8">
              <a
                href="https://t.me/oromiascientechnology"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
                className="p-2 rounded-md bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06-.01.24-.02.38z"/></svg>
              </a>
              <a
                href="https://et.linkedin.com/in/otib123"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="p-2 rounded-md bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              </a>
              <a
                href="https://www.facebook.com/ATSTQO"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="p-2 rounded-md bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
              </a>
            </div>
            
            <div className="pt-6 border-t border-border">
              <Link href="/login" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group">
                <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path></svg>
                {t('institutionalLogin')}
              </Link>
            </div>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground">
            {t('footerCopyrightUnified')}
          </p>
        </div>
      </div>
    </footer>
  );
}

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) return <>{children}</>;

  return (
    <>
      <HeaderComponent />
      {children}
      <FooterComponent />
      <CookieBanner />
    </>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Sora:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="antialiased" suppressHydrationWarning={true}>
          <CookieConsentProvider>
            <LanguageProvider>
              <ClientLayout />
              <LayoutContent>{children}</LayoutContent>
            </LanguageProvider>
          </CookieConsentProvider>
      </body>
    </html>
  );
}
