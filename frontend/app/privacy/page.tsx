'use client';

import Link from 'next/link';
import { Language } from '@/lib/translations';
import { useLanguage } from '@/lib/language-context';
import { useCookieConsent } from '@/lib/cookie-consent';

interface PrivacyContent {
  title: string;
  subtitle: string;
  sections: Array<{ title: string; paragraphs: string[] }>;
  cookiesTitle: string;
  cookiesDesc: string;
  manageCookiesBtn: string;
  tableHeaders: { category: string; purpose: string; status: string };
  rows: {
    necessary: { name: string; desc: string; status: string };
    preferences: { name: string; desc: string };
    maps: { name: string; desc: string };
  };
  enabledLabel: string;
  disabledLabel: string;
  rightsSuffixBeforeEmail: string;
  rightsSeeAlso: string;
  termsLabel: string;
}

const PRIVACY_CONTENT: Record<Language, PrivacyContent> = {
  en: {
    title: 'Privacy Policy',
    subtitle:
      'Effective December 2026. How OSTA collects, processes, and safeguards student data and browser storage.',
    sections: [
      {
        title: 'Data Controller',
        paragraphs: [
          'The OSTA Internship Portal is operated by the Oromia Science and Technology Authority (OSTA), Nifas Silk-Lafto, Addis Ababa, Ethiopia. Questions regarding student records or privacy may be directed to contact@osta.gov.et or +251-91836-5217.',
        ],
      },
      {
        title: 'Information We Collect',
        paragraphs: [
          'Account & Identity: Full name, university or personal email address, phone number, role, and bcrypt-hashed password credentials.',
          'Academic & Application Records: University name, department, preferred internship field, submission timestamps, review status history, and official reviewer comments.',
          'Uploaded Documents & Inquiries: Student ID, official University Letter, optional CV (PDF, JPG, or PNG), and messages sent through the portal inquiry forms.',
        ],
      },
      {
        title: 'How Your Information Is Used',
        paragraphs: [
          'Information is collected solely to verify student eligibility, coordinate endorsement with your university, assign OSTA technical placements, issue verifiable approval letters, and deliver application status notifications.',
          'Uploaded files and personal records are accessed only by authorized OSTA administrators and designated university reviewers. OSTA does not sell or disclose student data for advertising.',
        ],
      },
      {
        title: 'Retention, Security & Your Rights',
        paragraphs: [
          'Passwords are stored using bcrypt hashing and authenticated requests use signed JWT tokens. Application records and issued placement letters are retained to verify internship authenticity during and after each intake cycle.',
        ],
      },
    ],
    cookiesTitle: 'Cookies & Browser Storage',
    cookiesDesc:
      'Optional storage and third-party map embeds stay disabled until you enable them.',
    manageCookiesBtn: 'Manage Cookie Preferences',
    tableHeaders: { category: 'Category', purpose: 'Purpose', status: 'Status' },
    rows: {
      necessary: {
        name: 'Strictly Necessary',
        desc: 'Authentication session and your consent record (osta_cookie_consent).',
        status: 'Active',
      },
      preferences: {
        name: 'Language & UI Preferences',
        desc: 'Persists your selected language (English, አማርኛ, Afaan Oromoo) across visits.',
      },
      maps: {
        name: 'Third-Party Google Maps',
        desc: 'Loads the embedded Google Map on the Home and Contact pages.',
      },
    },
    enabledLabel: 'Enabled',
    disabledLabel: 'Disabled',
    rightsSuffixBeforeEmail:
      'To request correction or removal of personal records where permitted by institutional policy, email',
    rightsSeeAlso: 'See also our',
    termsLabel: 'Terms & Conditions',
  },
  am: {
    title: 'የግላዊነት ፖሊሲ',
    subtitle:
      'ከታህሳስ 2026 ጀምሮ ተግባራዊ። ኦስታ የተማሪ መረጃን እና የአሳሽ ማከማቻን እንዴት እንደሚሰበስብ፣ እንደሚጠቀም እና እንደሚጠብቅ።',
    sections: [
      {
        title: 'የመረጃ ተቆጣጣሪ',
        paragraphs: [
          'የኦስታ ኢንተርንሺፕ ፖርታል በኦሮሚያ ሳይንስ እና ቴክኖሎጂ ባለስልጣን (ኦስታ)፣ ንፋስ ስልክ ላፍቶ፣ አዲስ አበባ ይተዳደራል። ስለ ተማሪ መዝገቦች ወይም ግላዊነት ጥያቄዎች ወደ contact@osta.gov.et ወይም +251-91836-5217 መላክ ይቻላል።',
        ],
      },
      {
        title: 'የምንሰበስበው መረጃ',
        paragraphs: [
          'መለያ እና ማንነት፦ ሙሉ ስም፣ የዩኒቨርሲቲ ወይም የግል ኢሜይል፣ ስልክ ቁጥር፣ ሚና እና በbcrypt የተመሰጠረ የይለፍ ቃል።',
          'የትምህርት እና የማመልከቻ መዝገቦች፦ የዩኒቨርሲቲ ስም፣ ክፍል፣ የተመረጠ የኢንተርንሺፕ ዘርፍ፣ የማስገቢያ ቀን እና የግምገማ ሁኔታ።',
          'የተሰቀሉ ሰነዶች እና ጥያቄዎች፦ የተማሪ መለያ፣ የዩኒቨርሲቲ ደብዳቤ፣ አማራጭ ሲቪ (PDF፣ JPG፣ PNG) እና በመገኛ ቅጾች የተላኩ መልእክቶች።',
        ],
      },
      {
        title: 'መረጃዎ እንዴት ጥቅም ላይ ይውላል',
        paragraphs: [
          'መረጃ የሚሰበሰበው የተማሪን ብቁነት ለማረጋገጥ፣ ከዩኒቨርሲቲ ጋር ለማጽደቅ፣ የኦስታ ምደባ ለመስጠት እና የሁኔታ ማሳወቂያዎችን ለመላክ ብቻ ነው።',
          'የተሰቀሉ ፋይሎች እና የግል መዝገቦች የሚታዩት በተፈቀደላቸው የኦስታ እና የዩኒቨርሲቲ ገምጋሚዎች ብቻ ነው። ኦስታ መረጃን ለማስታወቂያ አይሸጥም ወይም አያጋራም።',
        ],
      },
      {
        title: 'ማቆያ፣ ደህንነት እና መብቶችዎ',
        paragraphs: [
          'የይለፍ ቃሎች በbcrypt ተመስጥረው ይቀመጣሉ፤ ጥያቄዎችም በተፈረመ JWT ይረጋገጣሉ። የማመልከቻ መዝገቦች እና የምደባ ደብዳቤዎች ትክክለኛነታቸውን ለማረጋገጥ ይቀመጣሉ።',
        ],
      },
    ],
    cookiesTitle: 'ኩኪዎች እና የአሳሽ ማከማቻ',
    cookiesDesc:
      'አማራጭ ማከማቻ እና የሶስተኛ ወገን ካርታዎች እስኪፈቀዱ ድረስ እንደተዘጉ ይቆያሉ።',
    manageCookiesBtn: 'የኩኪ ምርጫዎችን አስተዳድር',
    tableHeaders: { category: 'ምድብ', purpose: 'ዓላማ', status: 'ሁኔታ' },
    rows: {
      necessary: {
        name: 'በጥብቅ አስፈላጊ',
        desc: 'የማረጋገጫ ክፍለ-ጊዜ እና የፈቃድ መዝገብዎ (osta_cookie_consent)።',
        status: 'ንቁ',
      },
      preferences: {
        name: 'የቋንቋ እና የገጽ ምርጫዎች',
        desc: 'የመረጡትን ቋንቋ (English, አማርኛ, Afaan Oromoo) በጉብኝቶች መካከል ያስታውሳል።',
      },
      maps: {
        name: 'የሶስተኛ ወገን Google Maps',
        desc: 'በመነሻ እና በመገኛ ገጾች ላይ የGoogle ካርታውን ይጭናል።',
      },
    },
    enabledLabel: 'ነቅቷል',
    disabledLabel: 'ተሰናክሏል',
    rightsSuffixBeforeEmail:
      'በተቋማዊ ፖሊሲ መሰረት የግል መዝገቦችን ማስተካከል ወይም ማስወገድ ለመጠየቅ ወደ',
    rightsSeeAlso: 'በተጨማሪም ይመልከቱ፦',
    termsLabel: 'ውሎች እና ሁኔታዎች',
  },
  om: {
    title: 'Imaammata Dhuunfaa',
    subtitle:
      'Muddee 2026 irraa eegalee kan hojjetu. Akkaataa OSTA odeeffannoo barattootaa fi kuusaa biraawuzarii itti funaanu, itti fayyadamu fi eegu.',
    sections: [
      {
        title: 'Toʼataa Odeeffannoo',
        paragraphs: [
          'Poortaaliin Internship OSTA Abbaa Aangoo Saayinsii fi Teknooloojii Oromiyaa (OSTA), Nifaas Silk-Laaftoo, Finfinnee, Itoophiyaatiin kan geggeeffamu dha. Gaaffiiwwan galmee barataa ykn dhuunfaa gara contact@osta.gov.et ykn +251-91836-5217 erguu dandeessu.',
        ],
      },
      {
        title: 'Odeeffannoo Nuti Funaannu',
        paragraphs: [
          'Herrega fi Eenyummaa: Maqaa guutuu, imeelii yuunivarsiitii ykn dhuunfaa, lakkoofsa bilbilaa, gahee fi jecha icciitii bcrypt tiin dhokfame.',
          'Galmee Barnootaa fi Iyyannoo: Maqaa yuunivarsiitii, damee, damee internship filatame, yeroo ergamaa fi seenaa gamaaggamaa.',
          'Ragaalee Olkaʼamanii fi Gaaffilee: Lakkoofsa Barataa, Xalayaa Yuunivarsiitii, CV filannoo (PDF, JPG, PNG) fi ergaawwan unka qunnamtiin ergaman.',
        ],
      },
      {
        title: 'Odeeffannoon Keessan Akkamitti Tajaajila',
        paragraphs: [
          'Odeeffannoon ulaagaa barataa mirkaneessuu, yuunivarsiitii waliin qindoomuu, ramaddii OSTA kennuu fi beeksisa haalaa erguu qofaaf funaanama.',
          'Faayiloonni olkaʼamanii fi galmeen dhuunfaa bulchitoota OSTA fi gamaaggamtoota yuunivarsiitii hayyamaman qofaan ilaalama. OSTAn odeeffannoo barattootaa beeksisaaf hin gurguru.',
        ],
      },
      {
        title: 'Tursiisuu, Nageenya fi Mirgoota Keessan',
        paragraphs: [
          'Jechoonni icciitii bcrypt tiin dhokfamanii kuufamu; gaaffileenis JWT mallatteeffameen mirkaneeffamu. Galmeewwan iyyannoo fi xalayaan ramaddii mirkaneessa dhugummaaf ni tursiifamu.',
        ],
      },
    ],
    cookiesTitle: 'Kuukii fi Kuusaa Biraawuzarii',
    cookiesDesc:
      'Kuusaan filannoo fi kaartaan qaama sadaffaa hanga hayyamtanitti cufamanii turu.',
    manageCookiesBtn: 'Filannoowwan Kuukii Bulchi',
    tableHeaders: { category: 'Gosa', purpose: 'Kaayyoo', status: 'Haala' },
    rows: {
      necessary: {
        name: 'Baayʼee Barbaachisaa',
        desc: 'Seensa mirkaneessaa fi galmee hayyama keetii (osta_cookie_consent).',
        status: 'Hojjechaa jira',
      },
      preferences: {
        name: 'Filannoowwan Afaanii fi Mulʼataa',
        desc: 'Afaan filatte (English, አማርኛ, Afaan Oromoo) daawwannaa keessatti yaadata.',
      },
      maps: {
        name: 'Google Maps Qaama Sadaffaa',
        desc: 'Kaartaa Google fuula Mana fi Qunnamtii irratti feʼa.',
      },
    },
    enabledLabel: 'Banaa',
    disabledLabel: 'Cufaa',
    rightsSuffixBeforeEmail:
      'Akkaataa imaammata dhaabbataatiin galmee dhuunfaa sirreessuu ykn haquu gaafachuuf gara',
    rightsSeeAlso: 'Akkasumas ilaali:',
    termsLabel: 'Haalotaa fi Dambiiwwan',
  },
};

export default function PrivacyPage() {
  const { language } = useLanguage();
  const { consent, openPreferences } = useCookieConsent();
  const content = PRIVACY_CONTENT[language] ?? PRIVACY_CONTENT.en;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="border-b border-border py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="max-w-2xl text-3xl font-semibold tracking-[-0.022em] text-foreground [text-wrap:balance] sm:text-5xl">
            {content.title}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground [text-wrap:pretty]">
            {content.subtitle}
          </p>
        </div>
      </section>

      <section className="bg-card py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="divide-y divide-border border-y border-border">
            {content.sections.slice(0, 3).map((item) => (
              <div
                key={item.title}
                className="grid grid-cols-1 gap-4 py-8 lg:grid-cols-12 lg:gap-12"
              >
                <h2 className="text-base font-medium text-foreground lg:col-span-4">
                  {item.title}
                </h2>
                <div className="space-y-3 text-sm leading-relaxed text-muted-foreground lg:col-span-8">
                  {item.paragraphs.map((text, idx) => (
                    <p key={idx} className="max-w-2xl [text-wrap:pretty]">
                      {text}
                    </p>
                  ))}
                </div>
              </div>
            ))}

            {/* Cookies & Storage Row */}
            <div className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:gap-12">
              <div className="space-y-4 lg:col-span-4">
                <h2 className="text-base font-medium text-foreground">
                  {content.cookiesTitle}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">
                  {content.cookiesDesc}
                </p>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="inline-flex min-h-[44px] w-fit items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {content.manageCookiesBtn}
                </button>
              </div>

              <div className="lg:col-span-8">
                <div className="overflow-x-auto rounded-lg border border-border bg-background">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border text-foreground">
                      <tr>
                        <th className="px-4 py-3 font-medium">{content.tableHeaders.category}</th>
                        <th className="px-4 py-3 font-medium">{content.tableHeaders.purpose}</th>
                        <th className="px-4 py-3 font-medium">{content.tableHeaders.status}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-muted-foreground">
                      <tr>
                        <td className="px-4 py-3 font-medium text-foreground">
                          {content.rows.necessary.name}
                        </td>
                        <td className="px-4 py-3">{content.rows.necessary.desc}</td>
                        <td className="px-4 py-3 font-mono text-[#EDBF9B]">
                          {content.rows.necessary.status}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-medium text-foreground">
                          {content.rows.preferences.name}
                        </td>
                        <td className="px-4 py-3">{content.rows.preferences.desc}</td>
                        <td className="px-4 py-3 font-mono text-foreground">
                          {consent.preferences ? content.enabledLabel : content.disabledLabel}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-medium text-foreground">
                          {content.rows.maps.name}
                        </td>
                        <td className="px-4 py-3">{content.rows.maps.desc}</td>
                        <td className="px-4 py-3 font-mono text-foreground">
                          {consent.thirdPartyMaps ? content.enabledLabel : content.disabledLabel}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Retention & Rights Row */}
            <div className="grid grid-cols-1 gap-4 py-8 lg:grid-cols-12 lg:gap-12">
              <h2 className="text-base font-medium text-foreground lg:col-span-4">
                {content.sections[3].title}
              </h2>
              <div className="space-y-3 text-sm leading-relaxed text-muted-foreground lg:col-span-8">
                <p className="max-w-2xl [text-wrap:pretty]">
                  {content.sections[3].paragraphs[0]}
                </p>
                <p className="max-w-2xl [text-wrap:pretty]">
                  {content.rightsSuffixBeforeEmail}{' '}
                  <a
                    href="mailto:contact@osta.gov.et"
                    className="text-foreground underline underline-offset-4 hover:text-primary"
                  >
                    contact@osta.gov.et
                  </a>
                  . {content.rightsSeeAlso}{' '}
                  <Link
                    href="/terms"
                    className="text-foreground underline underline-offset-4 hover:text-primary"
                  >
                    {content.termsLabel}
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
