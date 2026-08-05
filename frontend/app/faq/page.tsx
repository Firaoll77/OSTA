"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";

type FAQ = { q: string; a: string; category: string; icon: string; popular?: boolean };

export default function FAQPage() {
  const { t } = useLanguage();
  
  const faqs: FAQ[] = useMemo(() => [
    { q: "Who can apply for internship?", a: "Undergraduate and postgraduate students enrolled at recognized universities in Ethiopia can apply, subject to program-specific criteria set by Oromia Science and Technology Authority (OSTA).", category: "Eligibility", icon: "👥", popular: true },
    { q: "What documents are required?", a: "At minimum: Student ID and University Letter. A CV (PDF) is optional. Check the Apply page for accepted formats and size limits.", category: "Documents", icon: "📄", popular: true },
    { q: "How do I apply?", a: "Login or register as a student, go to Apply Now, fill your personal info, upload required documents, review, and submit your application.", category: "Application", icon: "📝" },
    { q: "How do I track my application?", a: "Go to the Track Application page or your Dashboard. You will also receive in-app notifications for each update.", category: "Tracking", icon: "📊" },
    { q: "How long does approval take?", a: "The review time varies. University verification and OSTA review are required. You will be notified once a decision is made.", category: "Process", icon: "⏱️", popular: true },
    { q: "How do I download my approval letter?", a: "If your application is approved, the Approval Letter section appears on your Dashboard. Click Download to get a PDF copy.", category: "Documents", icon: "📋" },
    { q: "How do I choose my internship field?", a: "After approval, the Choose Internship Field section appears in your Dashboard. Select an available field (e.g., Software Development, Networking, Data Science) and submit.", category: "Selection", icon: "🎯" },
    { q: "What if my preferred field is full?", a: "Fields have quotas. If a field is full, you must choose another available field or wait for capacity to open.", category: "Selection", icon: "⚠️" },
    { q: "What file types and sizes are accepted?", a: "PDF, JPG, and PNG up to 10MB per file. The CV should be PDF if you provide it.", category: "Technical", icon: "💾" },
    { q: "Can I edit my application after submitting?", a: "You cannot edit after submission unless the Admin requests more documents or your application is rejected.", category: "Application", icon: "✏️" },
    { q: "I forgot my password. What should I do?", a: "Use the Forgot Password link on the Login page to reset your password (if enabled). Otherwise, contact support by email or phone.", category: "Account", icon: "🔐" },
    { q: "What languages are supported?", a: "The portal supports English, Amharic, and Afaan Oromo in key areas. More localization can be added over time.", category: "Technical", icon: "🌐" },
    { q: "How is my data used?", a: "Your data is used solely for internship processing by OSTA and partner institutions. Documents are stored securely and reviewed only by authorized staff.", category: "Privacy", icon: "🔒" },
    { q: "Who do I contact for help?", a: "Email: oromiasciencetechnology@gmail.com or phone: +251-91836-5217. You can also check the Contact page for more details.", category: "Support", icon: "📞" }
  ], []);

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  const categories = useMemo(() => {
    const cats = ["All", ...Array.from(new Set(faqs.map(f => f.category)))];
    return cats;
  }, [faqs]);
  
  const filtered = useMemo(() => {
    let result = faqs;
    
    if (selectedCategory !== "All") {
      result = result.filter(x => x.category === selectedCategory);
    }
    
    if (query.trim()) {
      const ql = query.toLowerCase();
      result = result.filter(x => x.q.toLowerCase().includes(ql) || x.a.toLowerCase().includes(ql));
    }
    
    return result;
  }, [query, selectedCategory, faqs]);
  
  const popularFaqs = useMemo(() => faqs.filter(f => f.popular), [faqs]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      {/* Enhanced Header */}
      <header className="text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-full border border-purple-200 dark:border-purple-800">
          <span className="text-2xl">❓</span>
          <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Help Center</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-400 dark:to-indigo-400 bg-clip-text text-transparent">{t('faqPageTitle')}</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">{t('faqPageSubtitle')}</p>
        
        {/* Search and Filter */}
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-purple-200 focus:border-purple-400 focus:outline-none bg-white dark:bg-gray-800 dark:border-purple-700 dark:focus:border-purple-500 text-gray-900 dark:text-gray-100"
              aria-label="Search FAQs"
            />
          </div>
          
          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  selectedCategory === cat
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-purple-200 dark:border-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900/20'
                }`}
              >
                {cat === 'All' ? t('allCategories') : cat}
              </button>
            ))}
          </div>
        </div>
      </header>
      
      {/* Popular FAQs */}
      {selectedCategory === "All" && !query && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">🔥</span>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{t('popularQuestions')}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {popularFaqs.map((item, idx) => (
              <div key={idx} className="group p-4 rounded-xl bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border border-orange-200 dark:border-orange-800 hover:shadow-lg transition-all duration-300">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-xs font-medium text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-800/50 px-2 py-1 rounded-full">{item.category}</span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">{item.q}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {selectedCategory === "All" ? "All Questions" : `${selectedCategory} Questions`}
          </h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {filtered.length} {filtered.length === 1 ? 'question' : 'questions'}
          </span>
        </div>
        
        <div className="space-y-4">
          {filtered.map((item, idx) => (
            <details key={idx} className="group rounded-2xl border-2 border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-gray-800/50 hover:shadow-lg transition-all duration-300 [&_summary::-webkit-details-marker]:hidden">
              <summary className="cursor-pointer select-none flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg group-hover:bg-purple-100 dark:group-hover:bg-purple-800/50 transition-colors">
                    <span className="text-xl">{item.icon}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-800/50 px-2 py-1 rounded-full">{item.category}</span>
                      {item.popular && (
                        <span className="text-xs font-medium text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-800/50 px-2 py-1 rounded-full">Popular</span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{item.q}</h3>
                  </div>
                </div>
                <div className="relative h-6 w-6 shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 h-6 w-6 opacity-100 group-open:opacity-0 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9" />
                  </svg>
                  <svg xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 h-6 w-6 opacity-0 group-open:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12H9" />
                  </svg>
                </div>
              </summary>
              <div className="mt-4 pl-16">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{item.a}</p>
              </div>
            </details>
          ))}
          
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No results found</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">Try adjusting your search terms or category filter.</p>
              <button
                onClick={() => { setQuery(""); setSelectedCategory("All"); }}
                className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Enhanced Footer */}
      <footer className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-2xl border border-purple-200 dark:border-purple-800 p-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="text-3xl">💬</span>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Still need help?</h3>
          </div>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Can't find what you're looking for? Our support team is here to help you with any questions about the internship program.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-6">
            <Link href="/contact" className="inline-flex items-center gap-2 px-6 py-3 bg-purple-500 text-white font-semibold rounded-xl hover:bg-purple-600 hover:shadow-lg transform hover:scale-105 transition-all duration-300">
              <span>📧</span>
              <span>Contact Support</span>
            </Link>
            <a href="mailto:oromiasciencetechnology@gmail.com" className="inline-flex items-center gap-2 px-6 py-3 border-2 border-purple-500 text-purple-600 dark:text-purple-400 font-semibold rounded-xl hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all duration-300">
              <span>✉️</span>
              <span>Email Us</span>
            </a>
          </div>
          <div className="mt-6 pt-6 border-t border-purple-200 dark:border-purple-800">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              <strong>Quick Contact:</strong> oromiasciencetechnology@gmail.com | +251-91836-5217
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
