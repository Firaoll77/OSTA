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
    // Placeholder submit. In production, send to a backend endpoint or email service.
    setSent(true);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <header className="space-y-2 rounded-xl border p-6 bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
        <h1 className="text-2xl sm:text-3xl font-semibold">{t('contactTitle')}</h1>
        <p className="text-sm text-black/60 dark:text-white/60">{t('contactSubtitle')}</p>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Info */}
        <div className="rounded-xl border p-5 space-y-2 text-sm bg-emerald-50/60 border-emerald-300/70 dark:bg-emerald-900/20">
          <div className="font-semibold mb-2">{t('officeInformation')}</div>
          <p>Oromia Science and Technology Authority</p>
          <p>Address: Finfinne (Addis Ababa), Nifas Silk-Lafto</p>
          <p>Phone: +251-91836-5217</p>
          <p>Email: <a className="underline" href="mailto:oromiasciencetechnology@gmail.com">oromiasciencetechnology@gmail.com</a></p>
          <div className="pt-2 flex gap-3 text-sm">
            <a className="inline-flex items-center rounded-full px-3 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 dark:bg-emerald-800 dark:hover:bg-emerald-700 dark:text-emerald-100 transition" href="#" aria-label="Telegram">Telegram</a>
            <a className="inline-flex items-center rounded-full px-3 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 dark:bg-emerald-800 dark:hover:bg-emerald-700 dark:text-emerald-100 transition" href="#" aria-label="Facebook">Facebook</a>
            <a className="inline-flex items-center rounded-full px-3 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 dark:bg-emerald-800 dark:hover:bg-emerald-700 dark:text-emerald-100 transition" href="#" aria-label="LinkedIn">LinkedIn</a>
          </div>
        </div>

        {/* Map */}
        <div className="rounded-xl overflow-hidden border shadow-sm">
          <iframe
            title="Oromia S&T Authority Location"
            src="https://www.google.com/maps?q=Oromia+Science+and+Technology+Authority,+Nifas+Silk-Lafto,+Addis+Ababa&output=embed"
            className="w-full h-72 border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Form */}
        <div className="rounded-xl border p-5 bg-sky-50/60 border-sky-300/70 dark:bg-sky-900/20">
          <h3 className="text-lg font-semibold mb-4">{t('sendMessage')}</h3>
          {!sent ? (
            <form onSubmit={onSubmit} className="grid grid-cols-1 gap-3 text-sm">
              <label className="block">
                <label htmlFor="name" className="block text-sm font-medium mb-1">{t('yourName')}</label>
                <input value={name} onChange={e=>setName(e.target.value)} className="w-full rounded-md border-2 px-3 py-2 text-sm bg-white/70 dark:bg-white/10 border-sky-300/70 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition" required />
              </label>
              <label className="block">
                <label htmlFor="email" className="block text-sm font-medium mb-1">{t('yourEmail')}</label>
                <input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full rounded-md border-2 px-3 py-2 text-sm bg-white/70 dark:bg-white/10 border-sky-300/70 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition" required />
              </label>
              <label className="block">
                <label htmlFor="subject" className="block text-sm font-medium mb-1">{t('subject')}</label>
                <input value={subject} onChange={e=>setSubject(e.target.value)} className="w-full rounded-md border-2 px-3 py-2 text-sm bg-white/70 dark:bg-white/10 border-sky-300/70 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition" />
              </label>
              <label className="block">
                <label htmlFor="message" className="block text-sm font-medium mb-1">{t('message')}</label>
                <textarea value={message} onChange={e=>setMessage(e.target.value)} className="w-full rounded-md border-2 px-3 py-2 text-sm bg-white/70 dark:bg-white/10 border-sky-300/70 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition min-h-[120px]" required />
              </label>
              <div>
                <button type="submit" className="w-full rounded border px-4 py-2 bg-sky-600 text-white hover:bg-sky-700 transition">{t('sendMessage')}</button>
              </div>
            </form>
          ) : (
            <div className="rounded border border-emerald-500/60 bg-emerald-50 text-emerald-900 p-3 text-sm">Your message has been sent (placeholder). We will respond via email.</div>
          )}
        </div>

        {/* Support Tips */}
        <div className="rounded-xl border p-5 text-sm space-y-2 bg-amber-50/60 border-amber-300/70 dark:bg-amber-900/20">
          <div className="font-semibold">Support Tips</div>
          <ul className="list-disc ml-5 space-y-1">
            <li>For application status, use the <a className="underline" href="/track">Track Application</a> page.</li>
            <li>For approvals and letters, see the <a className="underline" href="/dashboard">Dashboard</a> after login.</li>
            <li>Ensure your documents are clear and under 10MB each (PDF, JPG, PNG).</li>
            <li>Include your full name and student ID in messages for quicker support.</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
