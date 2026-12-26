"use client";

import Link from "next/link";
import { useEffect, useState, useCallback, useMemo } from "react";
import { Toaster, toast } from "react-hot-toast";
import { sendContactMessage } from "@/lib/api";
import { useLanguage } from "../lib/language-context";
import HeroVisual from "@/components/HeroVisual";
import HeroMomentumStage from "@/components/HeroMomentumStage";
import MapEmbed from "@/components/MapEmbed";
import FaqAccordion from "@/components/FaqAccordion";
import InteractiveCta from "@/components/InteractiveCta";
import ScrollWaveDivider from "@/components/ScrollWaveDivider";

export default function Home() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState({
    applications_open: true,
  });
  const [loading, setLoading] = useState(true);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  const apiBase = useMemo(
    () => process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
    []
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [settingsRes, announcementsRes] = await Promise.all([
          fetch(`${apiBase}/settings`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          }),
          fetch(`${apiBase}/announcements`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          }),
        ]);

        if (settingsRes.ok) {
          const settingsData = await settingsRes.json();
          setSettings({
            applications_open: Boolean(settingsData.applications_open),
          });
        }

        if (announcementsRes.ok) {
          const announcementsData = await announcementsRes.json();
          setAnnouncements(announcementsData.announcements || []);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [apiBase]);

  const handleContactChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { id, value } = e.target;
      setContactForm((prev) => ({ ...prev, [id]: value }));
    },
    []
  );

  const handleContactSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      try {
        await sendContactMessage(contactForm);
        toast.success(t("messageSentSuccess"));
        setContactForm({ name: "", email: "", subject: "", message: "" });
      } catch (error: any) {
        toast.error(error.message || t("messageSentError"));
      } finally {
        setIsSubmitting(false);
      }
    },
    [contactForm]
  );

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Toaster position="top-center" reverseOrder={false} />

      {/* 1. Hero — Full-viewport scene + Halftone/Duotone + Momentum depth inertia */}
      <HeroMomentumStage
        className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-background py-16 sm:py-20"
      >
        <HeroVisual />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1
              data-depth="0.28"
              className="text-[42px] font-semibold leading-[1.04] tracking-[-0.03em] text-foreground will-change-transform [text-wrap:balance] sm:text-6xl lg:text-[72px]"
            >
              {t("heroTitle")}
            </h1>

            <p
              data-depth="0.2"
              className="mt-6 max-w-[34rem] text-lg leading-relaxed text-muted-foreground will-change-transform [text-wrap:pretty] sm:text-xl"
            >
              {t("heroSubtitle")}
            </p>

            <div
              data-depth="0.36"
              className="mt-10 flex flex-wrap items-center gap-3.5 will-change-transform"
            >
              {!loading && !settings.applications_open ? (
                <>
                  <InteractiveCta
                    href="/track"
                    variant="primary"
                    label={t("trackApplication")}
                    hoverLabel={t("checkStatus")}
                  />
                  <InteractiveCta
                    variant="disabled"
                    label={t("getStarted")}
                  />
                </>
              ) : (
                <>
                  <InteractiveCta
                    href="/apply"
                    variant="primary"
                    label={t("getStarted")}
                    hoverLabel={t("startApplication")}
                  />
                  <InteractiveCta
                    href="/track"
                    variant="secondary"
                    label={t("trackApplication")}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </HeroMomentumStage>

      <ScrollWaveDivider from="var(--background)" to="var(--card)" />

      {/* 2. Program Overview — clean, high-visibility 3-column section */}
      <section aria-labelledby="overview-heading" className="bg-card py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <h2
              id="overview-heading"
              className="text-3xl font-semibold tracking-[-0.02em] text-foreground [text-wrap:balance] sm:text-4xl"
            >
              {t("overviewHeading")}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
            {/* Eligibility */}
            <article className="group flex flex-col justify-between rounded-xl border border-border bg-background p-7 sm:p-8 transition-colors hover:border-foreground/25">
              <div>
                <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors group-hover:border-foreground/25">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z" />
                  </svg>
                </div>
                <h3 className="text-xl font-medium tracking-[-0.015em] text-foreground">
                  {t("eligibilityTitle")}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground [text-wrap:pretty]">
                  {t("eligibilityDesc")}
                </p>
              </div>
              <div className="mt-8 h-px w-full bg-border" aria-hidden="true" />
            </article>

            {/* Required Documents */}
            <article className="group flex flex-col justify-between rounded-xl border border-border bg-background p-7 sm:p-8 transition-colors hover:border-foreground/25">
              <div>
                <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors group-hover:border-foreground/25">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                </div>
                <h3 className="text-xl font-medium tracking-[-0.015em] text-foreground">
                  {t("requiredDocsTitle")}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground [text-wrap:pretty]">
                  {t("requiredDocsDesc")}
                </p>
              </div>
              <div className="mt-8 h-px w-full bg-border" aria-hidden="true" />
            </article>

            {/* Review & Placement (focal accent card) */}
            <article className="group flex flex-col justify-between rounded-xl border border-primary/40 bg-background p-7 sm:p-8 transition-colors hover:border-primary/70">
              <div>
                <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-lg border border-primary/35 bg-primary/15 text-primary">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                </div>
                <h3 className="text-xl font-medium tracking-[-0.015em] text-foreground">
                  {t("reviewPlacementTitle")}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground [text-wrap:pretty]">
                  {t("reviewPlacementDesc")}
                </p>
              </div>
              <div className="mt-8 h-[2px] w-full rounded-full bg-primary/70" aria-hidden="true" />
            </article>
          </div>
        </div>
      </section>

      <ScrollWaveDivider from="var(--card)" to="var(--background)" flip />

      {/* 3. Announcements */}
      <section
        aria-labelledby="news-heading"
        className="bg-background py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-baseline justify-between gap-4">
            <h2
              id="news-heading"
              className="text-3xl font-semibold tracking-[-0.015em] text-foreground [text-wrap:balance] sm:text-4xl"
            >
              {t("announcements")}
            </h2>
            <Link
              href="/announcements"
              className="text-sm font-medium text-foreground/80 underline-offset-4 hover:text-primary hover:underline transition-colors"
            >
              {t("viewAll")} →
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-lg border border-border bg-card p-6"
                >
                  <div className="mb-3 h-5 w-1/2 rounded bg-muted" />
                  <div className="mb-2 h-4 w-full rounded bg-muted" />
                  <div className="h-4 w-4/5 rounded bg-muted" />
                </div>
              ))}
            </div>
          ) : announcements.length === 0 ? (
            <div className="border-t border-border py-8 text-sm text-muted-foreground">
              {t("noActiveNoticesPrefix")}{" "}
              <Link href="/announcements" className="text-foreground underline underline-offset-4">
                {t("announcementsPageLink")}
              </Link>
              .
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {announcements.slice(0, 2).map((announcement) => (
                <Link
                  key={announcement._id}
                  href="/announcements"
                  className="group block rounded-lg border border-border bg-card p-6 transition-colors hover:border-foreground/30"
                >
                  <time className="font-mono text-xs text-muted-foreground">
                    {new Date(announcement.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </time>
                  <h3 className="mt-2 line-clamp-1 text-lg font-medium text-foreground group-hover:underline">
                    {announcement.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {announcement.content.replace(/<[^>]*>/g, "")}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <ScrollWaveDivider from="var(--background)" to="var(--card)" />

      {/* 4. Frequently Asked Questions (Asymmetric Split) */}
      <section aria-labelledby="faq-heading" className="bg-card py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2
                id="faq-heading"
                className="text-3xl font-semibold tracking-[-0.015em] text-foreground [text-wrap:balance] sm:text-4xl"
              >
                {t("faqSectionTitle")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">
                {t("faqSidebarDesc")}
              </p>
              <Link
                href="/faq"
                className="mt-6 inline-block text-sm font-medium text-foreground/80 underline-offset-4 hover:text-primary hover:underline transition-colors"
              >
                {t("viewAllFaqs")} →
              </Link>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion
                defaultOpenId="eligibility"
                surface="background"
                items={[
                  {
                    id: "eligibility",
                    question: t("faqQuestion1"),
                    answer: <p>{t("faqAnswer1")}</p>,
                  },
                  {
                    id: "documents",
                    question: t("faqQuestion2"),
                    answer: (
                      <div className="space-y-2.5">
                        <p>{t("faqAnswer2")}</p>
                        <p className="font-mono text-xs text-foreground">
                          {t("acceptedFormatsLine")}
                        </p>
                      </div>
                    ),
                  },
                  {
                    id: "timeline",
                    question: t("faqQuestion3"),
                    answer: (
                      <div className="space-y-3">
                        <p>{t("faqAnswer3")}</p>
                        <div className="flex flex-wrap gap-6 font-mono text-xs text-foreground">
                          <span>{t("ostaReviewTime")}</span>
                        </div>
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <ScrollWaveDivider from="var(--card)" to="var(--background)" flip />

      {/* 5. Office Location & Inquiry Form */}
      <section
        aria-labelledby="contact-heading"
        className="bg-background py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Office Info & Map */}
            <div className="space-y-6 lg:col-span-6">
              <div>
                <h2
                  id="contact-heading"
                  className="text-3xl font-semibold tracking-[-0.015em] text-foreground [text-wrap:balance] sm:text-4xl"
                >
                  {t("officeInquiriesHeading")}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {t("officeInquiriesDesc")}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 border-y border-border py-5 sm:grid-cols-2">
                <div>
                  <div className="text-xs font-medium text-muted-foreground">
                    {t("officeAddressLabel")}
                  </div>
                  <p className="mt-1 text-sm text-foreground">
                    {t("officeAddressShort")}
                  </p>
                </div>
                <div>
                  <div className="text-xs font-medium text-muted-foreground">
                    {t("email")}
                  </div>
                  <p className="mt-1 text-sm text-foreground">contact@osta.gov.et</p>
                </div>
              </div>

              <MapEmbed className="min-h-[16rem] w-full" />
            </div>

            {/* Inquiry Form */}
            <div className="rounded-xl border border-border bg-card p-6 sm:p-8 lg:col-span-6">
              <h3 className="text-lg font-medium text-foreground">{t("sendInquiryTitle")}</h3>
              <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    {t("fullName")}
                  </label>
                  <input
                    required
                    type="text"
                    id="name"
                    autoComplete="name"
                    placeholder={t("inquiryPlaceholderName")}
                    value={contactForm.name}
                    onChange={handleContactChange}
                    className="min-h-[48px] w-full rounded-lg border border-border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    {t("inquiryEmailLabel")}
                  </label>
                  <input
                    required
                    type="email"
                    id="email"
                    autoComplete="email"
                    placeholder={t("inquiryPlaceholderEmail")}
                    value={contactForm.email}
                    onChange={handleContactChange}
                    className="min-h-[48px] w-full rounded-lg border border-border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="subject"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    {t("subject")}
                  </label>
                  <input
                    required
                    type="text"
                    id="subject"
                    placeholder={t("inquiryPlaceholderSubject")}
                    value={contactForm.subject}
                    onChange={handleContactChange}
                    className="min-h-[48px] w-full rounded-lg border border-border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="message"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    {t("message")}
                  </label>
                  <textarea
                    required
                    id="message"
                    rows={4}
                    placeholder={t("inquiryPlaceholderMessage")}
                    value={contactForm.message}
                    onChange={handleContactChange}
                    className="w-full rounded-lg border border-border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
                  />
                </div>
                <InteractiveCta
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  label={isSubmitting ? t("sendingText") : t("sendMessageBtn")}
                  hoverLabel={t("submitInquiry")}
                />
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
