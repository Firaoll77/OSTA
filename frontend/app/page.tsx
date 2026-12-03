"use client";

import Link from "next/link";
import { useEffect, useState, useCallback, useMemo } from "react";
import { Toaster, toast } from "react-hot-toast";
import { sendContactMessage } from "@/lib/api";
import { useLanguage } from "../lib/language-context";
import HeroVisual from "@/components/HeroVisual";
import HeroMomentumStage from "@/components/HeroMomentumStage";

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
        toast.success("Message sent successfully.");
        setContactForm({ name: "", email: "", subject: "", message: "" });
      } catch (error: any) {
        toast.error(error.message || "Failed to send message.");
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
        className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden border-b border-border py-16 sm:py-20"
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
                  <Link
                    href="/track"
                    className="inline-flex min-h-[52px] w-fit items-center justify-center rounded-md bg-primary px-7 py-3.5 text-base font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                  >
                    {t("trackApplication")}
                  </Link>
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="inline-flex min-h-[52px] w-fit cursor-not-allowed items-center justify-center rounded-md border border-border bg-muted/90 px-7 py-3.5 text-base font-medium text-muted-foreground opacity-75"
                  >
                    {t("getStarted")}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/apply"
                    className="inline-flex min-h-[52px] w-fit items-center justify-center rounded-md bg-primary px-7 py-3.5 text-base font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                  >
                    {t("getStarted")}
                  </Link>
                  <Link
                    href="/track"
                    className="inline-flex min-h-[52px] w-fit items-center justify-center rounded-md border border-border bg-card/90 px-7 py-3.5 text-base font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {t("trackApplication")}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </HeroMomentumStage>

      {/* 2. Program Overview (Concise requirements & timeline below hero) */}
      <section aria-labelledby="overview-heading" className="border-b border-border bg-card py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2
            id="overview-heading"
            className="mb-10 text-xl font-medium tracking-[-0.01em] text-foreground sm:text-2xl"
          >
            What to know before applying
          </h2>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-12">
            <div>
              <h3 className="text-sm font-medium text-foreground">Eligibility</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">
                Open to undergraduate and postgraduate students enrolled at recognized universities in Ethiopia.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-foreground">Required Documents</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">
                Prepare your Student ID and official University Letter (PDF, JPG, or PNG, up to 10 MB). A CV is optional.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-foreground">Review &amp; Placement</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">
                Your university reviews first (3–7 days), followed by OSTA (5–10 days). Signed placement letters are issued in your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Announcements */}
      <section
        aria-labelledby="news-heading"
        className="border-b border-border bg-card py-20 lg:py-24"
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
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-lg border border-border bg-background p-6"
                >
                  <div className="mb-3 h-5 w-1/2 rounded bg-muted" />
                  <div className="mb-2 h-4 w-full rounded bg-muted" />
                  <div className="h-4 w-4/5 rounded bg-muted" />
                </div>
              ))}
            </div>
          ) : announcements.length === 0 ? (
            <div className="border-t border-border py-8 text-sm text-muted-foreground">
              No active notices at this time. Official intake updates are posted here and on the{" "}
              <Link href="/announcements" className="text-foreground underline underline-offset-4">
                announcements page
              </Link>
              .
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {announcements.slice(0, 2).map((announcement) => (
                <Link
                  key={announcement._id}
                  href="/announcements"
                  className="group block rounded-lg border border-border bg-background p-6 transition-colors hover:border-foreground/30"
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

      {/* 5. Frequently Asked Questions (Asymmetric Split) */}
      <section aria-labelledby="faq-heading" className="border-b border-border py-20 lg:py-24">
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
                Eligibility, required documents, and expected review timelines.
              </p>
              <Link
                href="/faq"
                className="mt-6 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {t("viewAllFaqs")} →
              </Link>
            </div>

            <div className="divide-y divide-border border-y border-border lg:col-span-8">
              <details className="group py-5 [&_summary::-webkit-details-marker]:hidden" open>
                <summary className="flex cursor-pointer items-center justify-between gap-4">
                  <h3 className="text-base font-medium text-foreground">
                    {t("faqQuestion1")}
                  </h3>
                  <span className="font-mono text-lg text-muted-foreground group-open:hidden">
                    +
                  </span>
                  <span className="hidden font-mono text-lg text-muted-foreground group-open:inline">
                    −
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">
                  {t("faqAnswer1")}
                </p>
              </details>

              <details className="group py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4">
                  <h3 className="text-base font-medium text-foreground">
                    {t("faqQuestion2")}
                  </h3>
                  <span className="font-mono text-lg text-muted-foreground group-open:hidden">
                    +
                  </span>
                  <span className="hidden font-mono text-lg text-muted-foreground group-open:inline">
                    −
                  </span>
                </summary>
                <div className="mt-3 max-w-2xl space-y-2 text-sm leading-relaxed text-muted-foreground">
                  <p className="[text-wrap:pretty]">{t("faqAnswer2")}</p>
                  <p className="font-mono text-xs text-foreground">
                    Accepted formats: PDF, JPG, PNG (up to 10 MB each)
                  </p>
                </div>
              </details>

              <details className="group py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4">
                  <h3 className="text-base font-medium text-foreground">
                    {t("faqQuestion3")}
                  </h3>
                  <span className="font-mono text-lg text-muted-foreground group-open:hidden">
                    +
                  </span>
                  <span className="hidden font-mono text-lg text-muted-foreground group-open:inline">
                    −
                  </span>
                </summary>
                <div className="mt-3 max-w-2xl space-y-3 text-sm leading-relaxed text-muted-foreground">
                  <p className="[text-wrap:pretty]">{t("faqAnswer3")}</p>
                  <div className="flex flex-wrap gap-6 font-mono text-xs text-foreground">
                    <span>University Review: 3–7 days</span>
                    <span>OSTA Review: 5–10 days</span>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Office Location & Inquiry Form */}
      <section
        aria-labelledby="contact-heading"
        className="bg-card py-20 lg:py-24"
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
                  OSTA Office &amp; Inquiries
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Oromia Science &amp; Technology Authority, Nifas Silk-Lafto, Addis Ababa.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 border-y border-border py-5 sm:grid-cols-2">
                <div>
                  <div className="font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground">
                    Office Address
                  </div>
                  <p className="mt-1 text-sm text-foreground">
                    Nifas Silk-Lafto, Addis Ababa
                  </p>
                </div>
                <div>
                  <div className="font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground">
                    Email
                  </div>
                  <p className="mt-1 text-sm text-foreground">contact@osta.gov.et</p>
                </div>
              </div>

              <div className="h-64 overflow-hidden rounded-lg border border-border bg-muted">
                <iframe
                  aria-label="Oromia Science and Technology Authority Location"
                  src="https://www.google.com/maps?q=Oromia+Science+and+Technology+Authority,+Nifas+Silk-Lafto,+Addis+Ababa&output=embed"
                  className="h-full w-full border-0 grayscale contrast-[1.08]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Inquiry Form */}
            <div className="rounded-lg border border-border bg-background p-6 sm:p-8 lg:col-span-6">
              <h3 className="text-lg font-medium text-foreground">Send an Inquiry</h3>
              <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    id="name"
                    autoComplete="name"
                    placeholder="Abebe Kebede"
                    value={contactForm.name}
                    onChange={handleContactChange}
                    className="min-h-[48px] w-full rounded-md border border-border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    University or Personal Email
                  </label>
                  <input
                    required
                    type="email"
                    id="email"
                    autoComplete="email"
                    placeholder="student@university.edu.et"
                    value={contactForm.email}
                    onChange={handleContactChange}
                    className="min-h-[48px] w-full rounded-md border border-border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="subject"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    Subject
                  </label>
                  <input
                    required
                    type="text"
                    id="subject"
                    placeholder="Placement inquiry or document question"
                    value={contactForm.subject}
                    onChange={handleContactChange}
                    className="min-h-[48px] w-full rounded-md border border-border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="message"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    Message
                  </label>
                  <textarea
                    required
                    id="message"
                    rows={4}
                    placeholder="Include your university name and application ID if applicable."
                    value={contactForm.message}
                    onChange={handleContactChange}
                    className="w-full rounded-md border border-border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[48px] w-fit rounded-md bg-primary px-7 py-3 text-base font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Sending…" : "Send Message"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
