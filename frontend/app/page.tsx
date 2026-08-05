"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useCallback, useMemo } from "react";
import { Toaster, toast } from 'react-hot-toast';
import { sendContactMessage } from "@/lib/api";
import { useLanguage } from "../lib/language-context";
import heroBg from "@/srs/image/image1.jpg";
import { motion } from "framer-motion";

export default function Home() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });
  const [settings, setSettings] = useState({
    applications_open: true,
    application_deadline: '2025-09-30T23:59:59.999Z'
  });
  const [loading, setLoading] = useState(true);
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000', []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, settingsRes, announcementsRes] = await Promise.all([
          fetch(`${apiBase}/applications/stats`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
          }),
          fetch(`${apiBase}/settings`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
          }),
          fetch(`${apiBase}/announcements`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
          })
        ]);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats({
            total: statsData.total || 0,
            pending: statsData.pending || 0,
            approved: statsData.approved || 0,
            rejected: statsData.rejected || 0
          });
        }

        if (settingsRes.ok) {
          const settingsData = await settingsRes.json();
          setSettings(settingsData);
        }

        if (announcementsRes.ok) {
          const announcementsData = await announcementsRes.json();
          setAnnouncements(announcementsData.announcements || []);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [apiBase]);

  const handleContactChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setContactForm(prev => ({ ...prev, [id]: value }));
  }, []);

  const handleContactSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await sendContactMessage(contactForm);
      toast.success('Message sent successfully!');
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message.');
    } finally {
      setIsSubmitting(false);
    }
  }, [contactForm]);

  if (loading) {
    return (
      <main className="min-h-screen bg-background">
        <Toaster position="top-center" reverseOrder={false} />
        {/* Skeleton Hero */}
        <section className="relative pt-24 pb-32 lg:pt-36 lg:pb-40 border-b border-border overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
              <div className="max-w-2xl text-left">
                <div className="h-8 w-48 bg-muted animate-pulse rounded-full mb-6"></div>
                <div className="h-16 lg:h-24 w-full bg-muted animate-pulse rounded-2xl mb-6"></div>
                <div className="h-16 w-3/4 bg-muted animate-pulse rounded-xl mb-8"></div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="h-14 w-full sm:w-40 bg-muted animate-pulse rounded-lg"></div>
                  <div className="h-14 w-full sm:w-40 bg-muted animate-pulse rounded-lg"></div>
                </div>
              </div>
              <div className="hidden lg:block relative aspect-[4/3] rounded-2xl bg-muted animate-pulse border border-border"></div>
            </div>
          </div>
        </section>
        {/* Skeleton Stats */}
        <section className="py-24 bg-muted/30 border-b border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="p-8 rounded-2xl bg-card border border-border h-48 animate-pulse"></div>
              ))}
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background overflow-hidden">
      <Toaster position="top-center" reverseOrder={false} />

      {/* 1. Hero / Welcome Section */}
      <section id="hero" className="relative pt-24 pb-32 lg:pt-36 lg:pb-40 border-b border-border overflow-hidden">
        {/* Subtle Background Gradients */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:32px_32px]"></div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            {/* Left Content */}
            <div className="max-w-2xl text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-sm font-semibold text-primary mb-6 shadow-sm"
              >
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05, ease: "easeOut" }}
                className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground mb-6 leading-[1.1]"
              >
                {t('heroTitle')}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
                className="text-lg sm:text-xl text-muted-foreground mb-10 leading-relaxed max-w-lg"
              >
                {t('heroSubtitle')}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15, ease: "easeOut" }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Link href="/apply" className="w-full sm:w-auto">
                  <button
                    className="inline-flex w-full items-center justify-center rounded-lg bg-foreground text-background px-8 py-4 text-base font-semibold hover:bg-foreground/90 transition-all shadow-md"
                  >
                    <span>{t('getStarted')}</span>
                  </button>
                </Link>
                <Link href="/track" className="w-full sm:w-auto">
                  <button
                    className="inline-flex w-full items-center justify-center rounded-lg border-2 border-border bg-background hover:bg-muted text-foreground px-8 py-4 text-base font-semibold transition-all shadow-sm"
                  >
                    {t('trackApplication')}
                  </button>
                </Link>
              </motion.div>

              {/* Social Proof */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="mt-10 flex items-center gap-4 text-sm text-muted-foreground"
              >
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`w-8 h-8 rounded-full border-2 border-background bg-muted flex items-center justify-center`} style={{ zIndex: 5 - i }}>
                      <svg className="w-4 h-4 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
                    </div>
                  ))}
                </div>
                <p>Join <strong>10,000+</strong> students from top universities</p>
              </motion.div>
            </div>

            {/* Right Image/Graphics (Visible on large screens) */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="relative hidden lg:block"
            >
              <div className="relative rounded-2xl overflow-hidden border border-border shadow-2xl bg-card aspect-[4/3]">
                <Image
                  src={heroBg}
                  alt="Internship platform illustration"
                  fill
                  className="object-cover opacity-90"
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Application Status Highlights */}
      <section aria-labelledby="status-heading" className="py-24 bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-card border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Status</div>
                <svg className="w-6 h-6 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-3xl font-bold text-foreground mb-2">
                {loading ? '...' : (settings.applications_open ? t('open') : t('close'))}
              </div>
              <p className="text-muted-foreground">
                {settings.applications_open ? t('applicationSubmitted') : 'Applications are currently closed'}
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-card border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Deadline</div>
                <svg className="w-6 h-6 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="text-3xl font-bold text-foreground mb-2">
                {loading ? '...' : new Date(settings.application_deadline).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
              <p className="text-muted-foreground">Submit before 11:59 PM EAT</p>
            </div>

            <div className="p-8 rounded-2xl bg-card border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Applicants</div>
                <svg className="w-6 h-6 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="text-3xl font-bold text-foreground mb-2">
                {loading ? '...' : stats.total.toLocaleString()}
              </div>
              <p className="text-muted-foreground">Students have applied so far</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section aria-labelledby="how-heading" className="py-24 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16">
            <h2 id="how-heading" className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-4">{t('howItWorksTitle')}</h2>
            <p className="text-lg text-muted-foreground max-w-2xl">{t('heroSubtitle')}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="rounded-xl border p-6 text-center bg-card border-border hover:border-primary hover:shadow-lg transition-all">
              <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center text-primary">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">{t('step1Title')}</h3>
              <p className="text-sm text-muted-foreground">{t('step1Description')}</p>
            </div>
            <div className="rounded-xl border p-6 text-center bg-card border-border hover:border-primary hover:shadow-lg transition-all">
              <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center text-primary">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 21h7a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v11m0 5l4.879-4.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242z" /></svg>
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">{t('step2Title')}</h3>
              <p className="text-sm text-muted-foreground">{t('step2Description')}</p>
            </div>
            <div className="rounded-xl border p-6 text-center bg-card border-border hover:border-primary hover:shadow-lg transition-all">
              <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center text-primary">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">{t('step3Title')}</h3>
              <p className="text-sm text-muted-foreground">{t('step3Description')}</p>
            </div>
            <div className="rounded-xl border p-6 text-center bg-card border-border hover:border-primary hover:shadow-lg transition-all">
              <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center text-primary">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">{t('step4Title')}</h3>
              <p className="text-sm text-muted-foreground">{t('step4Description')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Announcements / Updates */}
      <section aria-labelledby="news-heading" className="py-24 bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12">
            <div>
              <h2 id="news-heading" className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-4">{t('announcements')}</h2>
              <p className="text-lg text-muted-foreground max-w-2xl">{t('welcomeMessage')}</p>
            </div>
            <Link href="/announcements" className="hidden sm:inline-flex items-center gap-2 text-sm font-medium hover:text-muted-foreground transition-colors mt-6 sm:mt-0">
              View all
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                <div key={i} className="rounded-2xl border border-border p-8 bg-card animate-pulse">
                  <div className="h-6 bg-muted rounded w-1/3 mb-4"></div>
                  <div className="h-4 bg-muted rounded w-full mb-2"></div>
                  <div className="h-4 bg-muted rounded w-5/6"></div>
                </div>
              ))}
            </div>
          ) : announcements.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-border rounded-2xl">
              <svg className="w-12 h-12 text-muted-foreground mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9.5a2 2 0 00-.586-1.414l-4.5-4.5A2 2 0 0012.586 3H12" />
              </svg>
              <h3 className="text-lg font-semibold text-foreground mb-2">No Announcements</h3>
              <p className="text-muted-foreground">Check back later for important updates and news.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {announcements.slice(0, 2).map((announcement) => (
                <Link
                  key={announcement._id}
                  href="/announcements"
                  className="block rounded-2xl border border-border p-8 bg-card hover:border-muted-foreground transition-colors group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-semibold text-foreground line-clamp-1 group-hover:underline">
                      {announcement.title}
                    </h3>
                    <svg className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </div>
                  <p className="text-muted-foreground mb-6 line-clamp-2 leading-relaxed">
                    {announcement.content.replace(/<[^>]*>/g, '')}
                  </p>
                  <time className="text-sm font-medium text-muted-foreground">
                    {new Date(announcement.createdAt).toLocaleDateString('en-US', {
                      month: 'long', day: 'numeric', year: 'numeric'
                    })}
                  </time>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <Link href="/announcements" className="text-sm font-medium text-primary hover:text-primary-hover">View all announcements →</Link>
          </div>
        </div>
      </section>

      {/* 5. Enhanced FAQ Section */}
      <section aria-labelledby="faq-heading" className="py-24 border-b border-border">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 id="faq-heading" className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-4">Frequently Asked Questions</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Find quick answers to common questions about the internship program.</p>
          </div>

          <div className="space-y-4">
            <details className="group rounded-xl border border-border p-6 bg-card [&_summary::-webkit-details-marker]:hidden" open>
              <summary className="flex items-center justify-between cursor-pointer">
                <h3 className="text-lg font-semibold text-foreground">Who can apply for an internship?</h3>
                <div className="relative h-5 w-5 shrink-0 text-muted-foreground">
                  <svg className="absolute inset-0 h-5 w-5 opacity-100 group-open:opacity-0 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                  <svg className="absolute inset-0 h-5 w-5 opacity-0 group-open:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" /></svg>
                </div>
              </summary>
              <div className="mt-4 pt-4 border-t border-border">
                <p className="leading-relaxed text-muted-foreground">Undergraduate and postgraduate students enrolled at recognized universities in Ethiopia are eligible, subject to program-specific criteria set by OSTA.</p>
              </div>
            </details>

            <details className="group rounded-xl border border-border p-6 bg-card [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex items-center justify-between cursor-pointer">
                <h3 className="text-lg font-semibold text-foreground">What documents are required?</h3>
                <div className="relative h-5 w-5 shrink-0 text-muted-foreground">
                  <svg className="absolute inset-0 h-5 w-5 opacity-100 group-open:opacity-0 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                  <svg className="absolute inset-0 h-5 w-5 opacity-0 group-open:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" /></svg>
                </div>
              </summary>
              <div className="mt-4 pt-4 border-t border-border">
                <p className="leading-relaxed text-muted-foreground mb-4">At minimum: Student ID and University Letter. A CV (PDF) is optional. Check the Apply page for accepted formats and size limits.</p>
                <div className="bg-muted rounded p-4 text-sm text-foreground font-medium">
                  Accepted formats: PDF, JPG, PNG (up to 10MB each)
                </div>
              </div>
            </details>

            <details className="group rounded-xl border border-border p-6 bg-card [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex items-center justify-between cursor-pointer">
                <h3 className="text-lg font-semibold text-foreground">How long does approval take?</h3>
                <div className="relative h-5 w-5 shrink-0 text-muted-foreground">
                  <svg className="absolute inset-0 h-5 w-5 opacity-100 group-open:opacity-0 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                  <svg className="absolute inset-0 h-5 w-5 opacity-0 group-open:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" /></svg>
                </div>
              </summary>
              <div className="mt-4 pt-4 border-t border-border">
                <p className="leading-relaxed text-muted-foreground mb-4">Reviews are conducted by your university and OSTA. Timing varies, but updates are visible in your dashboard.</p>
                <div className="flex flex-col sm:flex-row gap-6 text-sm text-foreground font-medium">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-foreground rounded-full"></div>
                    University Review: 3-7 days
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-foreground rounded-full"></div>
                    OSTA Review: 5-10 days
                  </div>
                </div>
              </div>
            </details>
          </div>

          <div className="mt-12 text-center">
            <Link href="/faq" className="inline-flex items-center justify-center rounded-lg border border-border bg-background hover:bg-muted text-foreground px-6 py-3 text-sm font-medium transition-colors">
              View All FAQs
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Location & Contact Info */}
      <section aria-labelledby="contact-heading" className="py-24 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 id="contact-heading" className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-4">Get In Touch</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">We are here to help. Reach out to us with any questions or drop us a message.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Info & Map */}
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl border border-border bg-card">
                  <svg className="w-6 h-6 text-foreground mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                  <h3 className="font-semibold text-foreground mb-1">Address</h3>
                  <p className="text-sm text-muted-foreground">Oromia Science & Technology Office, Addis Ababa</p>
                </div>
                <div className="p-6 rounded-2xl border border-border bg-card">
                  <svg className="w-6 h-6 text-foreground mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                  <h3 className="font-semibold text-foreground mb-1">Email</h3>
                  <p className="text-sm text-muted-foreground">osta@gmail.com</p>
                </div>
              </div>
              <div className="rounded-2xl overflow-hidden border border-border h-64 bg-muted">
                <iframe
                  title="Oromia S&T Authority Location"
                  src="https://www.google.com/maps?q=Oromia+Science+and+Technology+Authority,+Nifas+Silk-Lafto,+Addis+Ababa&output=embed"
                  className="w-full h-full border-0 grayscale opacity-90 contrast-125"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Contact Form */}
            <div className="rounded-2xl border border-border p-8 bg-card">
              <h3 className="text-2xl font-bold text-foreground mb-6">Send a Message</h3>
              <form onSubmit={handleContactSubmit} className="space-y-5">
                <div>
                  <label htmlFor="name" className="sr-only">Name</label>
                  <input required type="text" id="name" placeholder="Your Name" value={contactForm.name} onChange={handleContactChange} className="w-full rounded border border-border bg-background p-3 text-sm focus:border-primary focus:outline-none" />
                </div>
                <div>
                  <label htmlFor="email" className="sr-only">Email</label>
                  <input required type="email" id="email" placeholder="Your Email" value={contactForm.email} onChange={handleContactChange} className="w-full rounded border border-border bg-background p-3 text-sm focus:border-primary focus:outline-none" />
                </div>
                <div>
                  <label htmlFor="subject" className="sr-only">Subject</label>
                  <input required type="text" id="subject" placeholder="Subject" value={contactForm.subject} onChange={handleContactChange} className="w-full rounded border border-border bg-background p-3 text-sm focus:border-primary focus:outline-none" />
                </div>
                <div>
                  <label htmlFor="message" className="sr-only">Message</label>
                  <textarea required id="message" placeholder="Your Message" rows={5} value={contactForm.message} onChange={handleContactChange} className="w-full rounded border border-border bg-background p-3 text-sm focus:border-primary focus:outline-none"></textarea>
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full rounded-lg bg-primary px-5 py-3 text-primary-foreground font-medium hover:bg-primary-hover shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Call to Action (Bottom Banner) */}
      <section id="apply-cta" className="py-24 border-t border-border bg-muted/50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground mb-6">Ready to start your journey?</h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">Create your account and submit your application today.</p>
          <div className="mt-6">
            <Link href="/apply" className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground px-8 py-4 text-lg font-medium hover:bg-primary-hover shadow-lg transition-all">Apply Now →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

