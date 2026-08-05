'use client';

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import logo from "@/srs/image/logo.jpg";
import { Roboto } from "next/font/google";
import AuthHeader from "../components/AuthHeader";
import React, { useState } from "react";
import { LanguageProvider, useLanguage } from "../lib/language-context";
import "./globals.css";
import ClientLayout from "./layout.client";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

function HeaderComponent() {
  const { t, language } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  return (
    <header className="sticky top-0 z-50 glass-nav shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Left: Logo + System Name */}
          <Link href="/" className="flex items-center gap-4 hover:opacity-90 transition-opacity">
            <div className="relative">
              <Image
                src={logo}
                alt="Oromia Science & Technology logo"
                className="h-12 w-12 rounded-lg object-cover shadow-sm border border-border flex-shrink-0"
              />
              <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 bg-primary rounded-full border-2 border-background"></div>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-foreground tracking-tight sm:text-lg lg:text-xl leading-tight">
                OSTA
              </span>
              <span className="text-muted-foreground font-medium text-xs sm:text-sm">
                {language === 'am' ? 'የኢንተርንሺፕ አስተዳደር' : 'Internship Portal'}
              </span>
            </div>
          </Link>

          {/* Center: Desktop Navigation Links */}
          <NavigationLinks />

          {/* Right: Language + Auth Buttons + Mobile Toggle */}
          <div className="flex items-center gap-3 sm:gap-5">
            <LanguageSelector />
            <div className="hidden md:block">
              <AuthHeader />
            </div>
            <button 
              className="md:hidden p-2 -mr-2 text-foreground hover:bg-muted rounded-md transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile menu"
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
        <div className="md:hidden absolute top-20 left-0 w-full bg-background border-b border-border shadow-lg animate-in slide-in-from-top-2">
          <div className="px-4 py-6 space-y-4">
            <nav className="flex flex-col space-y-4">
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="text-foreground font-medium hover:text-primary transition-colors">{t('home')}</Link>
              <Link href="/track" onClick={() => setIsMobileMenuOpen(false)} className="text-foreground font-medium hover:text-primary transition-colors">{t('trackApplication')}</Link>
              <Link href="/announcements" onClick={() => setIsMobileMenuOpen(false)} className="text-foreground font-medium hover:text-primary transition-colors">{t('announcements')}</Link>
              <Link href="/faq" onClick={() => setIsMobileMenuOpen(false)} className="text-foreground font-medium hover:text-primary transition-colors">{t('faq')}</Link>
              <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="text-foreground font-medium hover:text-primary transition-colors">{t('contact')}</Link>
            </nav>
            <div className="pt-6 border-t border-border flex flex-col gap-4">
              <Link href="/apply" onClick={() => setIsMobileMenuOpen(false)} className="w-full text-center px-4 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary-hover transition-colors shadow-sm">{t('applyNow')}</Link>
              <div className="flex justify-center w-full">
                <AuthHeader />
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function NavigationLinks() {
  const { t, language } = useLanguage();
  
  return (
    <nav className="hidden md:flex items-center justify-center gap-6 lg:gap-8 text-sm font-medium text-muted-foreground">
      <Link href="/" className="hover:text-foreground transition-colors whitespace-nowrap">{t('home')}</Link>
      <Link href="/track" className="hover:text-foreground transition-colors whitespace-nowrap">{t('trackApplication')}</Link>
      <Link href="/announcements" className="hover:text-foreground transition-colors whitespace-nowrap">{t('announcements')}</Link>
      <Link href="/faq" className="hover:text-foreground transition-colors whitespace-nowrap">{t('faq')}</Link>
      <Link href="/contact" className="hover:text-foreground transition-colors whitespace-nowrap">{t('contact')}</Link>
      <Link href="/apply" className="ml-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary-hover shadow-sm transition-all whitespace-nowrap">{t('applyNow')}</Link>
    </nav>
  );
}

function LanguageSelector() {
  const { language, setLanguage } = useLanguage();
  
  return (
    <div className="flex items-center gap-2 text-sm">
      <svg className="w-4 h-4 text-muted-foreground hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path>
      </svg>
      <select 
        id="lang" 
        name="lang" 
        value={language}
        onChange={(e) => setLanguage(e.target.value as any)}
        className="border border-border rounded-md px-2 py-1.5 text-sm bg-transparent text-foreground min-w-[100px] focus:border-foreground focus:outline-none transition-colors"
      >
        <option value="en">English</option>
        <option value="am">አማርኛ</option>
        <option value="om">Afaan Oromo</option>
      </select>
    </div>
  );
}

function FooterComponent() {
  const { t, language } = useLanguage();
  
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
              Empowering Ethiopia's future through technology, innovation, and youth opportunity.
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                Finfinne, Ethiopia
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
            <h3 className="font-semibold text-foreground mb-6">Quick Links</h3>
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
            <h3 className="font-semibold text-foreground mb-6">Resources</h3>
            <ul className="space-y-4">
              <li><Link href="/login" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('login')}</Link></li>
              <li><Link href="/register" className="text-sm text-muted-foreground hover:text-primary transition-colors">Register</Link></li>
              <li><Link href="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">Terms & Conditions</Link></li>
              <li><Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Institutional / Social */}
          <div>
            <h3 className="font-semibold text-foreground mb-6">Connect With Us</h3>
            <div className="flex gap-3 mb-8">
              <a href="#" aria-label="Telegram" className="p-2 rounded-md bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06-.01.24-.02.38z"/></svg>
              </a>
              <a href="#" aria-label="LinkedIn" className="p-2 rounded-md bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              </a>
              <a href="#" aria-label="Facebook" className="p-2 rounded-md bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
              </a>
            </div>
            
            <div className="pt-6 border-t border-border">
              <Link href={{ pathname: "/login", query: { email: "oromiasciencetechnology@gmail.com", password: "qwer1234" } }} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group">
                <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path></svg>
                Institutional Login
              </Link>
            </div>
          </div>
        </div>
        
        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">{t('footerCopyright')}</p>
          <div className="text-sm text-muted-foreground">
            OSTA © {new Date().getFullYear()} All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}

function LayoutContent({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderComponent />
      {children}
      <FooterComponent />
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
      <body className={`${roboto.variable} antialiased`} suppressHydrationWarning={true}>

          <LanguageProvider>
            <ClientLayout />
            <LayoutContent>{children}</LayoutContent>
          </LanguageProvider>

      </body>
    </html>
  );
}
