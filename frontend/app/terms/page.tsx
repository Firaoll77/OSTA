'use client';

import Link from 'next/link';
import { Language } from '@/lib/translations';
import { useLanguage } from '@/lib/language-context';

interface TermsContent {
  title: string;
  subtitle: string;
  sections: Array<{ title: string; paragraphs: string[] }>;
  contactPrefix: string;
  contactOr: string;
  contactLinkLabel: string;
}

const TERMS_CONTENT: Record<Language, TermsContent> = {
  en: {
    title: 'Terms & Conditions',
    subtitle:
      'Effective December 2026. Rules governing student applications, university verification, and placement through the OSTA Internship Portal.',
    sections: [
      {
        title: 'Scope & Acceptance',
        paragraphs: [
          'By registering, signing in, or submitting an internship application through the Oromia Science and Technology Authority (OSTA) Internship Portal, you agree to these Terms & Conditions. This portal serves university students, university coordinators, and authorized OSTA staff.',
        ],
      },
      {
        title: 'Program Eligibility',
        paragraphs: [
          'Internship applications are open to undergraduate and postgraduate students currently enrolled at recognized universities in Ethiopia, subject to intake windows, department criteria, and placement capacity set by OSTA.',
        ],
      },
      {
        title: 'Submissions & Required Documents',
        paragraphs: [
          'Personal, academic, and contact details submitted on your profile and application must match your official university records.',
          'Each application requires a valid Student ID and an official University Letter, with an optional CV. Accepted formats are PDF, JPG, and PNG up to 10 MB per file. Submitting altered or false records results in rejection and notice to your sending university.',
        ],
      },
      {
        title: 'Review, Quotas & Placement Letters',
        paragraphs: [
          'Submissions undergo endorsement by your university and review by OSTA. Once submitted, applications cannot be edited unless an administrator requests additional documents or rejects the application.',
          'Approved applicants select an available technical field from their dashboard subject to active capacity quotas. Official placement letters issued through the portal carry verification hashes valid only for the named student, university, and term.',
        ],
      },
      {
        title: 'Account Security & Acceptable Use',
        paragraphs: [
          'You are responsible for keeping your account credentials confidential. Attempting to bypass authentication, access restricted administrative routes, upload malicious payloads, or disrupt portal availability is prohibited.',
        ],
      },
      {
        title: 'Amendments & Contact',
        paragraphs: [
          'OSTA may update intake schedules, document criteria, or these terms as operational needs require.',
        ],
      },
    ],
    contactPrefix: 'Direct inquiries to',
    contactOr: 'or use the',
    contactLinkLabel: 'Contact page',
  },
  am: {
    title: 'ውሎች እና ሁኔታዎች',
    subtitle:
      'ከታህሳስ 2026 ጀምሮ ተግባራዊ። በኦስታ ኢንተርንሺፕ ፖርታል በኩል የተማሪዎችን ማመልከቻ፣ የዩኒቨርሲቲ ማረጋገጫ እና ምደባ የሚገዙ ደንቦች።',
    sections: [
      {
        title: 'ተፈጻሚነት እና ተቀባይነት',
        paragraphs: [
          'በኦሮሚያ ሳይንስ እና ቴክኖሎጂ ባለስልጣን (ኦስታ) ኢንተርንሺፕ ፖርታል በመመዝገብ፣ በመግባት ወይም ማመልከቻ በማስገባት በእነዚህ ውሎች እና ሁኔታዎች ተስማምተዋል። ይህ ፖርታል የዩኒቨርሲቲ ተማሪዎችን፣ የዩኒቨርሲቲ አስተባባሪዎችን እና የተፈቀደላቸውን የኦስታ ሰራተኞችን ያገለግላል።',
        ],
      },
      {
        title: 'የፕሮግራም ብቁነት',
        paragraphs: [
          'የኢንተርንሺፕ ማመልከቻዎች በኢትዮጵያ ውስጥ በታወቁ ዩኒቨርሲቲዎች የተመዘገቡ የመጀመሪያ ዲግሪ እና የድህረ ምረቃ ተማሪዎች በኦስታ የተቀመጡ የመቀበያ ጊዜያትን፣ የክፍል መስፈርቶችን እና የቦታ አቅምን መሰረት በማድረግ ክፍት ናቸው።',
        ],
      },
      {
        title: 'ማመልከቻ እና የሚያስፈልጉ ሰነዶች',
        paragraphs: [
          'በመገለጫዎ እና በማመልከቻዎ ላይ የሚያስገቡት የግል፣ የትምህርት እና የመገናኛ መረጃ ከኦፊሴላዊ የዩኒቨርሲቲ መዝገብዎ ጋር መዛመድ አለበት።',
          'እያንዳንዱ ማመልከቻ ትክክለኛ የተማሪ መለያ እና ኦፊሴላዊ የዩኒቨርሲቲ ደብዳቤ (እና አማራጭ ሲቪ) ይጠይቃል። ተቀባይነት ያላቸው ቅርጸቶች PDF፣ JPG እና PNG እስከ 10 MB በፋይል ናቸው። የተቀየረ ወይም የተሳሳተ መረጃ ማስገባት ውድቅ እንዲሆን እና ለዩኒቨርሲቲዎ እንዲሳወቅ ያደርጋል።',
        ],
      },
      {
        title: 'ግምገማ፣ ኮታ እና የምደባ ደብዳቤዎች',
        paragraphs: [
          'ማመልከቻዎች በዩኒቨርሲቲዎ ማረጋገጫ እና በኦስታ ግምገማ ያልፋሉ። አንዴ ከተላኩ በኋላ አስተዳዳሪ ተጨማሪ ሰነድ ካልጠየቀ ወይም ማመልከቻው ውድቅ ካልሆነ በስተቀር ማስተካከል አይቻልም።',
          'ተቀባይነት ያገኙ አመልካቾች ባለው የቦታ ኮታ መሰረት ከዳሽቦርዳቸው ውስጥ የቴክኒክ ዘርፍ ይመርጣሉ። በፖርታሉ የሚሰጡ የምደባ ደብዳቤዎች ለተጠቀሰው ተማሪ፣ ዩኒቨርሲቲ እና ጊዜ ብቻ የሚያገለግል የማረጋገጫ ኮድ ይይዛሉ።',
        ],
      },
      {
        title: 'የመለያ ደህንነት እና ተገቢ አጠቃቀም',
        paragraphs: [
          'የመለያ የይለፍ ቃልዎን በሚስጥር የመጠበቅ ኃላፊነት አለብዎት። ማረጋገጫን ማለፍ፣ የተገደቡ የአስተዳደር ገጾችን መሞከር፣ ጎጂ ፋይሎችን መጫን ወይም የፖርታሉን አገልግሎት ማስተጓጎል የተከለከለ ነው።',
        ],
      },
      {
        title: 'ማሻሻያዎች እና ግንኙነት',
        paragraphs: [
          'ኦስታ እንደ አስፈላጊነቱ የመቀበያ መርሐ ግብሮችን፣ የሰነድ መስፈርቶችን ወይም እነዚህን ውሎች ሊያሻሽል ይችላል።',
        ],
      },
    ],
    contactPrefix: 'ጥያቄዎችን ወደ',
    contactOr: 'ይላኩ ወይም',
    contactLinkLabel: 'የመገኛ ገጽን ይጠቀሙ',
  },
  om: {
    title: 'Haalotaa fi Dambiiwwan',
    subtitle:
      'Muddee 2026 irraa eegalee kan hojjetu. Dambiiwwan iyyannoo barattootaa, mirkaneessa yuunivarsiitii fi ramaddii Poortaalii Internship OSTA bulchan.',
    sections: [
      {
        title: 'Daangaa fi Fudhatama',
        paragraphs: [
          'Poortaalii Internship Abbaa Aangoo Saayinsii fi Teknooloojii Oromiyaa (OSTA) irratti galmaaʼuun, seenuun ykn iyyannoo galchuun Haalotaa fi Dambiiwwan kana fudhattaniittu. Poortaaliin kun barattoota yuunivarsiitii, qindeessitoota yuunivarsiitii fi hojjettoota OSTA hayyamamaniif tajaajila.',
        ],
      },
      {
        title: 'Ulaagaa Sagantaa',
        paragraphs: [
          'Iyyannoon internship barattoota digrii jalqabaa fi lammaffaa yuunivarsiitiiwwan beekamoo Itoophiyaa keessatti galmaaʼaniif yeroo simannaa, ulaagaa damee fi dandeettii bakka OSTA murteessuun banaa dha.',
        ],
      },
      {
        title: 'Galchii fi Ragaalee Barbaachisan',
        paragraphs: [
          'Odeeffannoon dhuunfaa, barnootaa fi qunnamtii galchitan galmee yuunivarsiitii keessanii waliin walsimuu qaba.',
          'Iyyannoon tokko Lakkoofsa Barataa sirrii fi Xalayaa Yuunivarsiitii (CVn filannoo dha) barbaada. Bifti fudhatamu PDF, JPG fi PNG hanga 10 MB tokkoon tokkoon faayiliiti. Ragaa sobaa ykn jijjiirame galchuun iyyannoo haquu fi yuunivarsiitiif beeksisuu fida.',
        ],
      },
      {
        title: 'Gamaaggama, Kootaa fi Xalayaa Ramaddii',
        paragraphs: [
          'Iyyannoowwan mirkaneessa yuunivarsiitii fi gamaaggama OSTA keessa darbu. Erga ergamee booda yoo bulchaan ragaa dabalataa gaafate ykn yoo gatame malee fooyyessuun hin dandaʼamu.',
          'Iyyattoonni fudhataman kootaa jiru irratti hundaaʼuun gabatee hojii isaanii keessaa damee filatu. Xalayaan ramaddii poortaaliin kennamu barataa maqaan dhahame, yuunivarsiitii fi yeroo sana qofaaf kan tajaajilu dha.',
        ],
      },
      {
        title: 'Nageenya Herregaa fi Itti Fayyadama Sirrii',
        paragraphs: [
          'Jecha icciitii herrega keessanii eeguuf itti gaafatamummaa qabdu. Mirkaneessa darbuu yaaluu, fuula bulchiinsaa hayyamni hin kennamneef seenuu, faayilii miidhaa qabu olkaaʼuu ykn tajaajila poortaalii jeequun dhowwaa dha.',
        ],
      },
      {
        title: 'Fooyyaʼiinsaa fi Qunnamtii',
        paragraphs: [
          'OSTA akka barbaachisummaa hojiitti sagantaa simannaa, ulaagaa ragaalee ykn haalota kana fooyyessuu dandaʼa.',
        ],
      },
    ],
    contactPrefix: 'Gaaffilee gara',
    contactOr: 'ergaa ykn',
    contactLinkLabel: 'Fuula Qunnamtii fayyadamaa',
  },
};

export default function TermsPage() {
  const { language } = useLanguage();
  const content = TERMS_CONTENT[language] ?? TERMS_CONTENT.en;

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
            {content.sections.map((item, index) => {
              const isLast = index === content.sections.length - 1;
              return (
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
                    {isLast && (
                      <p className="max-w-2xl [text-wrap:pretty]">
                        {content.contactPrefix}{' '}
                        <a
                          href="mailto:contact@osta.gov.et"
                          className="text-foreground underline underline-offset-4 hover:text-primary"
                        >
                          contact@osta.gov.et
                        </a>{' '}
                        {content.contactOr}{' '}
                        <Link
                          href="/contact"
                          className="text-foreground underline underline-offset-4 hover:text-primary"
                        >
                          {content.contactLinkLabel}
                        </Link>
                        .
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
