"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";

type FAQ = { q: string; a: string; category: string; icon: string; popular?: boolean };

export default function FAQPage() {
  const { t } = useLanguage();

  const faqs: FAQ[] = useMemo(() => [
    { q: "Who can apply for internship?", a: "Undergraduate and postgraduate students enrolled at recognized universities in Ethiopia can apply, subject to program-specific criteria set by Oromia Science and Technology Authority (OSTA).", category: "Eligibility", icon: "fi-rr-users", popular: true },
    { q: "What documents are required?", a: "At minimum: Student ID and University Letter. A CV (PDF) is optional. Check the Apply page for accepted formats and size limits.", category: "Documents", icon: "fi-rr-document", popular: true },
    { q: "How do I apply?", a: "Login or register as a student, go to Apply Now, fill your personal info, upload required documents, review, and submit your application.", category: "Application", icon: "fi-rr-file-add" },
    { q: "How do I track my application?", a: "Go to the Track Application page or your Dashboard. You will also receive in-app notifications for each update.", category: "Tracking", icon: "fi-rr-chart-histogram" },
    { q: "How long does approval take?", a: "The review time varies. University verification and OSTA review are required. You will be notified once a decision is made.", category: "Process", icon: "fi-rr-clock", popular: true },
    { q: "How do I download my approval letter?", a: "If your application is approved, the Approval Letter section appears on your Dashboard. Click Download to get a PDF copy.", category: "Documents", icon: "fi-rr-download" },
    { q: "How do I choose my internship field?", a: "After approval, the Choose Internship Field section appears in your Dashboard. Select an available field (e.g., Software Development, Networking, Data Science) and submit.", category: "Selection", icon: "fi-rr-category" },
    { q: "What if my preferred field is full?", a: "Fields have quotas. If a field is full, you must choose another available field or wait for capacity to open.", category: "Selection", icon: "fi-rr-triangle-warning" },
    { q: "What file types and sizes are accepted?", a: "PDF, JPG, and PNG up to 10MB per file. The CV should be PDF if you provide it.", category: "Technical", icon: "fi-rr-file" },
    { q: "Can I edit my application after submitting?", a: "You cannot edit after submission unless the Admin requests more documents or your application is rejected.", category: "Application", icon: "fi-rr-edit" },
    { q: "I forgot my password. What should I do?", a: "Use the Forgot Password link on the Login page to reset your password (if enabled). Otherwise, contact support by email or phone.", category: "Account", icon: "fi-rr-lock" },
    { q: "What languages are supported?", a: "The portal supports English, Amharic, and Afaan Oromo in key areas. More localization can be added over time.", category: "Technical", icon: "fi-rr-language" },
    { q: "How is my data used?", a: "Your data is used solely for internship processing by OSTA and partner institutions. Documents are stored securely and reviewed only by authorized staff.", category: "Privacy", icon: "fi-rr-shield-check" },
    { q: "Who do I contact for help?", a: "Email: oromiasciencetechnology@gmail.com or phone: +251-91836-5217. You can also check the Contact page for more details.", category: "Support", icon: "fi-rr-headset" }
  ], []);

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(faqs.map(f => f.category)))];
  }, [faqs]);

  const filtered = useMemo(() => {
    let result = faqs;
    if (selectedCategory !== "All") result = result.filter(x => x.category === selectedCategory);
    if (query.trim()) {
      const ql = query.toLowerCase();
      result = result.filter(x => x.q.toLowerCase().includes(ql) || x.a.toLowerCase().includes(ql));
    }
    return result;
  }, [query, selectedCategory, faqs]);

  const popularFaqs = useMemo(() => faqs.filter(f => f.popular), [faqs]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 space-y-10">
      {/* Header */}
      <header className="space-y-5">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{t('faqPageTitle')}</h1>
          <p className="text-muted-foreground mt-2">{t('faqPageSubtitle')}</p>
        </div>

        {/* Search */}
        <div className="relative max-w-xl">
          <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
            aria-label="Search FAQs"
          />
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80 border border-border'
              }`}
            >
              {cat === 'All' ? t('allCategories') : cat}
            </button>
          ))}
        </div>
      </header>

      {/* Popular FAQs */}
      {selectedCategory === "All" && !query && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <i className="fi fi-rr-star text-primary" />
            <h2 className="text-base font-semibold text-foreground">{t('popularQuestions')}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {popularFaqs.map((item, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-border bg-card hover:border-primary transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <i className={`fi ${item.icon} text-base text-primary`} />
                  <span className="text-xs text-muted-foreground">{item.category}</span>
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1">{item.q}</h3>
                <p className="text-xs text-muted-foreground line-clamp-3">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ list */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-foreground">
            {selectedCategory === "All" ? "All questions" : `${selectedCategory}`}
          </h2>
          <span className="text-xs text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? 'question' : 'questions'}
          </span>
        </div>

        <div className="space-y-2">
          {filtered.map((item, idx) => (
            <details
              key={idx}
              className="group rounded-xl border border-border bg-card [&_summary::-webkit-details-marker]:hidden hover:border-primary/40 transition-colors"
            >
              <summary className="cursor-pointer select-none flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex items-center gap-3 min-w-0">
                  <i className={`fi ${item.icon} text-base text-muted-foreground group-open:text-primary flex-shrink-0 transition-colors`} />
                  <span className="text-sm font-medium text-foreground">{item.q}</span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {item.popular && (
                    <span className="hidden sm:inline text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">Popular</span>
                  )}
                  <i className="fi fi-rr-angle-down text-muted-foreground text-xs group-open:rotate-180 transition-transform" />
                </div>
              </summary>
              <div className="px-5 pb-4 pt-0 border-t border-border">
                <p className="text-sm text-muted-foreground leading-relaxed pt-3">{item.a}</p>
              </div>
            </details>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-16 border border-dashed border-border rounded-xl">
              <i className="fi fi-rr-search text-3xl text-muted-foreground" />
              <h3 className="text-base font-semibold text-foreground mt-4 mb-1">No results found</h3>
              <p className="text-sm text-muted-foreground mb-4">Try different search terms or clear the category filter.</p>
              <button
                onClick={() => { setQuery(""); setSelectedCategory("All"); }}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Footer CTA */}
      <footer className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-start gap-4">
          <i className="fi fi-rr-headset text-2xl text-primary flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-base font-semibold text-foreground mb-1">Still need help?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Can't find what you're looking for? Our support team is here.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors"
              >
                <i className="fi fi-rr-envelope text-sm" />
                Contact support
              </Link>
              <a
                href="mailto:oromiasciencetechnology@gmail.com"
                className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                <i className="fi fi-rr-at text-sm" />
                Email us
              </a>
            </div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-5 pt-5 border-t border-border">
          oromiasciencetechnology@gmail.com · +251-91836-5217
        </p>
      </footer>
    </main>
  );
}
