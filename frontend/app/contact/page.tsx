"use client";

import { useState } from "react";
import { useLanguage } from "../../lib/language-context";

export default function ContactPage() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <header className="space-y-1 rounded-xl border border-border bg-card p-6">
        <h1 className="text-2xl font-bold text-foreground">{t('contactTitle')}</h1>
        <p className="text-sm text-muted-foreground">{t('contactSubtitle')}</p>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Info */}
        <div className="rounded-xl border border-border bg-card p-5 text-sm space-y-3">
          <p className="font-semibold text-foreground">{t('officeInformation')}</p>
          <ul className="space-y-2 text-muted-foreground">
            <li className="flex items-start gap-2">
              <i className="fi fi-rr-building text-primary mt-0.5 flex-shrink-0" />
              Oromia Science and Technology Authority, Nifas Silk-Lafto, Finfinne
            </li>
            <li className="flex items-center gap-2">
              <i className="fi fi-rr-phone-call text-primary flex-shrink-0" />
              +251-91836-5217
            </li>
            <li className="flex items-center gap-2">
              <i className="fi fi-rr-envelope text-primary flex-shrink-0" />
              <a className="hover:text-primary transition-colors" href="mailto:oromiasciencetechnology@gmail.com">
                oromiasciencetechnology@gmail.com
              </a>
            </li>
          </ul>
          <div className="pt-2 flex gap-2">
            <a href="#" aria-label="Telegram" className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors">
              <i className="fi fi-brands-telegram text-sm" /> Telegram
            </a>
            <a href="#" aria-label="Facebook" className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors">
              <i className="fi fi-brands-facebook text-sm" /> Facebook
            </a>
            <a href="#" aria-label="LinkedIn" className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors">
              <i className="fi fi-brands-linkedin text-sm" /> LinkedIn
            </a>
          </div>
        </div>

        {/* Map */}
        <div className="rounded-xl overflow-hidden border border-border">
          <iframe
            title="Oromia S&T Authority Location"
            src="https://www.google.com/maps?q=Oromia+Science+and+Technology+Authority,+Nifas+Silk-Lafto,+Addis+Ababa&output=embed"
            className="w-full h-72 border-0 grayscale opacity-90 contrast-125"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Form */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-base font-semibold text-foreground mb-4">{t('sendMessage')}</h3>
          {!sent ? (
            <form onSubmit={onSubmit} className="space-y-3 text-sm">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1 text-foreground">{t('yourName')}</label>
                <input id="name" value={name} onChange={e => setName(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors" required />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1 text-foreground">{t('yourEmail')}</label>
                <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors" required />
              </div>
              <div>
                <label htmlFor="subject" className="block text-sm font-medium mb-1 text-foreground">{t('subject')}</label>
                <input id="subject" value={subject} onChange={e => setSubject(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors" />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-1 text-foreground">{t('message')}</label>
                <textarea id="message" value={message} onChange={e => setMessage(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors min-h-[120px]" required />
              </div>
              <button type="submit" className="w-full rounded-lg bg-primary text-primary-foreground px-4 py-2.5 text-sm font-medium hover:bg-primary-hover transition-colors">
                {t('sendMessage')}
              </button>
            </form>
          ) : (
            <div className="rounded-lg border border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800 p-4 text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
              <i className="fi fi-rr-check-circle text-base flex-shrink-0" />
              Message sent. We will respond via email.
            </div>
          )}
        </div>

        {/* Support Tips */}
        <div className="rounded-xl border border-border bg-card p-5 text-sm space-y-3">
          <p className="font-semibold text-foreground">Support tips</p>
          <ul className="space-y-2 text-muted-foreground">
            <li className="flex items-start gap-2">
              <i className="fi fi-rr-info text-primary mt-0.5 flex-shrink-0" />
              For application status, use the <a className="text-primary hover:underline" href="/track">Track Application</a> page.
            </li>
            <li className="flex items-start gap-2">
              <i className="fi fi-rr-info text-primary mt-0.5 flex-shrink-0" />
              For approvals and letters, see your <a className="text-primary hover:underline" href="/dashboard">Dashboard</a> after login.
            </li>
            <li className="flex items-start gap-2">
              <i className="fi fi-rr-info text-primary mt-0.5 flex-shrink-0" />
              Documents must be clear and under 10MB each (PDF, JPG, PNG).
            </li>
            <li className="flex items-start gap-2">
              <i className="fi fi-rr-info text-primary mt-0.5 flex-shrink-0" />
              Include your full name and student ID for faster support.
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
