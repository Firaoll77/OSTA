export type Language = 'en' | 'am' | 'om';

export interface Translations {
  // Navigation
  home: string;
  applyNow: string;
  trackApplication: string;
  announcements: string;
  faq: string;
  contact: string;
  login: string;
  logout: string;
  dashboard: string;
  
  // Common
  loading: string;
  error: string;
  success: string;
  submit: string;
  cancel: string;
  save: string;
  edit: string;
  delete: string;
  search: string;
  filter: string;
  export: string;
  download: string;
  upload: string;
  close: string;
  open: string;
  view: string;
  back: string;
  next: string;
  previous: string;
  confirm: string;
  yes: string;
  no: string;
  
  // Application
  applicationForm: string;
  personalInformation: string;
  documents: string;
  review: string;
  fullName: string;
  studentId: string;
  email: string;
  phone: string;
  university: string;
  department: string;
  status: string;
  applicationId: string;
  submissionDate: string;
  reviewDate: string;
  
  // Documents
  studentIdDocument: string;
  universityLetter: string;
  cvResume: string;
  uploadDocument: string;
  downloadSummary: string;
  documentRequired: string;
  documentOptional: string;
  
  // Status
  pending: string;
  approved: string;
  rejected: string;
  submitted: string;
  draft: string;
  underReview: string;
  
  // Admin
  adminDashboard: string;
  manageApplications: string;
  manageUniversities: string;
  manageStudents: string;
  systemSettings: string;
  profileSettings: string;
  statistics: string;
  totalApplications: string;
  totalStudents: string;
  totalUniversities: string;
  recentActivity: string;
  
  // Form Fields
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  city: string;
  region: string;
  postalCode: string;
  emergencyContact: string;
  academicYear: string;
  gpa: string;
  
  // Messages
  applicationSubmitted: string;
  applicationApproved: string;
  applicationRejected: string;
  documentUploaded: string;
  profileUpdated: string;
  passwordChanged: string;
  invalidCredentials: string;
  sessionExpired: string;
  networkError: string;
  fileUploadError: string;
  fileTooLarge: string;
  invalidFileType: string;
  
  // Validation
  fieldRequired: string;
  invalidEmail: string;
  invalidPhone: string;
  passwordTooShort: string;
  passwordMismatch: string;
  
  // Time & Dates
  today: string;
  yesterday: string;
  tomorrow: string;
  thisWeek: string;
  thisMonth: string;
  thisYear: string;
  
  // System
  systemName: string;
  welcomeMessage: string;
  footerCopyright: string;
  privacyPolicy: string;
  termsOfService: string;
  aboutUs: string;
  howItWorks: string;
  support: string;
  
  // Homepage Content
  heroTitle: string;
  heroSubtitle: string;
  getStarted: string;
  startApplication: string;
  checkStatus: string;
  submitInquiry: string;
  learnMore: string;
  howItWorksTitle: string;
  step1Title: string;
  step1Description: string;
  step2Title: string;
  step2Description: string;
  step3Title: string;
  step3Description: string;
  step4Title: string;
  step4Description: string;
  featuresTitle: string;
  feature1Title: string;
  feature1Description: string;
  feature2Title: string;
  feature2Description: string;
  feature3Title: string;
  feature3Description: string;
  faqSectionTitle: string;
  faqQuestion1: string;
  faqAnswer1: string;
  faqQuestion2: string;
  faqAnswer2: string;
  faqQuestion3: string;
  faqAnswer3: string;
  readyToStart: string;
  readyToStartSubtitle: string;
  
  // Contact Page
  contactTitle: string;
  contactSubtitle: string;
  officeInformation: string;
  sendMessage: string;
  yourName: string;
  yourEmail: string;
  subject: string;
  message: string;
  
  // FAQ Page
  faqPageTitle: string;
  faqPageSubtitle: string;
  searchPlaceholder: string;
  allCategories: string;
  popularQuestions: string;
  viewAllFaqs: string;

  // Header, Footer & Auth
  portalName: string;
  applicationsClosed: string;
  quickLinks: string;
  resources: string;
  register: string;
  termsAndConditions: string;
  cookiePreferences: string;
  connectWithUs: string;
  institutionalLogin: string;
  footerTagline: string;
  footerLocation: string;
  footerCopyrightUnified: string;
  roleAdmin: string;
  roleOstaAdmin: string;
  roleStudent: string;

  // Landing Sections
  overviewHeading: string;
  eligibilityTitle: string;
  eligibilityDesc: string;
  requiredDocsTitle: string;
  requiredDocsDesc: string;
  reviewPlacementTitle: string;
  reviewPlacementDesc: string;
  viewAll: string;
  noActiveNoticesPrefix: string;
  announcementsPageLink: string;
  faqSidebarDesc: string;
  acceptedFormatsLine: string;
  universityReviewTime: string;
  ostaReviewTime: string;
  officeInquiriesHeading: string;
  officeInquiriesDesc: string;
  officeAddressLabel: string;
  officeAddressShort: string;
  sendInquiryTitle: string;
  inquiryEmailLabel: string;
  inquiryPlaceholderName: string;
  inquiryPlaceholderEmail: string;
  inquiryPlaceholderSubject: string;
  inquiryPlaceholderMessage: string;
  sendingText: string;
  sendMessageBtn: string;
  messageSentSuccess: string;
  messageSentError: string;

  // Cookie Consent & Map Embed
  cookieSettingsTitle: string;
  cookieBannerPrefix: string;
  cookieBannerAnd: string;
  customize: string;
  essentialOnly: string;
  acceptAll: string;
  savePreferences: string;
  cookieModalTitle: string;
  cookieModalSubtitle: string;
  strictlyNecessary: string;
  strictlyNecessaryDesc: string;
  activeStatus: string;
  languagePreferences: string;
  languagePreferencesDesc: string;
  thirdPartyMaps: string;
  thirdPartyMapsDesc: string;
  mapAddressFull: string;
  mapBlockedDesc: string;
  loadInteractiveMap: string;
  openInGoogleMaps: string;
  cookieSettingsLink: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    // Navigation
    home: 'Home',
    applyNow: 'Apply Now',
    trackApplication: 'Track Application',
    announcements: 'Announcements',
    faq: 'FAQ',
    contact: 'Contact',
    login: 'Login',
    logout: 'Logout',
    dashboard: 'Dashboard',
    
    // Common
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    submit: 'Submit',
    cancel: 'Cancel',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    download: 'Download',
    upload: 'Upload',
    close: 'Close',
    open: 'Open',
    view: 'View',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    confirm: 'Confirm',
    yes: 'Yes',
    no: 'No',
    
    // Application
    applicationForm: 'Application Form',
    personalInformation: 'Personal Information',
    documents: 'Documents',
    review: 'Review',
    fullName: 'Full Name',
    studentId: 'Student ID',
    email: 'Email',
    phone: 'Phone',
    university: 'University',
    department: 'Department',
    status: 'Status',
    applicationId: 'Application ID',
    submissionDate: 'Submission Date',
    reviewDate: 'Review Date',
    
    // Documents
    studentIdDocument: 'Student ID Document',
    universityLetter: 'University Letter',
    cvResume: 'CV/Resume',
    uploadDocument: 'Upload Document',
    downloadSummary: 'Download Summary',
    documentRequired: 'Required',
    documentOptional: 'Optional',
    
    // Status
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    submitted: 'Submitted',
    draft: 'Draft',
    underReview: 'Under Review',
    
    // Admin
    adminDashboard: 'Admin Dashboard',
    manageApplications: 'Manage Applications',
    manageUniversities: 'Manage Universities',
    manageStudents: 'Manage Students',
    systemSettings: 'System Settings',
    profileSettings: 'Profile Settings',
    statistics: 'Statistics',
    totalApplications: 'Total Applications',
    totalStudents: 'Total Students',
    totalUniversities: 'Total Universities',
    recentActivity: 'Recent Activity',
    
    // Form Fields
    firstName: 'First Name',
    lastName: 'Last Name',
    dateOfBirth: 'Date of Birth',
    gender: 'Gender',
    address: 'Address',
    city: 'City',
    region: 'Region',
    postalCode: 'Postal Code',
    emergencyContact: 'Emergency Contact',
    academicYear: 'Academic Year',
    gpa: 'GPA',
    
    // Messages
    applicationSubmitted: 'Your application has been submitted successfully.',
    applicationApproved: 'Your application has been approved.',
    applicationRejected: 'Your application has been rejected.',
    documentUploaded: 'Document uploaded successfully.',
    profileUpdated: 'Profile updated successfully.',
    passwordChanged: 'Password changed successfully.',
    invalidCredentials: 'Invalid email or password.',
    sessionExpired: 'Your session has expired. Please login again.',
    networkError: 'Network error. Please check your connection.',
    fileUploadError: 'Failed to upload file. Please try again.',
    fileTooLarge: 'File size is too large. Maximum size is 10MB.',
    invalidFileType: 'Invalid file type. Please upload PDF, DOC, or image files.',
    
    // Validation
    fieldRequired: 'This field is required.',
    invalidEmail: 'Please enter a valid email address.',
    invalidPhone: 'Please enter a valid phone number.',
    passwordTooShort: 'Password must be at least 8 characters long.',
    passwordMismatch: 'Passwords do not match.',
    
    // Time & Dates
    today: 'Today',
    yesterday: 'Yesterday',
    tomorrow: 'Tomorrow',
    thisWeek: 'This Week',
    thisMonth: 'This Month',
    thisYear: 'This Year',
    
    // System
    systemName: 'Oromia Internship Management System',
    welcomeMessage: 'Welcome to the Oromia Science and Technology Authority Internship Portal',
    footerCopyright: '© 2025 Oromia Science and Technology Authority. All rights reserved.',
    privacyPolicy: 'Privacy Policy',
    termsOfService: 'Terms of Service',
    aboutUs: 'About Us',
    howItWorks: 'How It Works',
    support: 'Support',
    
    // Homepage Content
    heroTitle: 'OSTA Student Internships',
    heroSubtitle: 'Apply for university placements and track your approval online.',
    getStarted: 'Apply for Internship',
    startApplication: 'Start Application',
    checkStatus: 'Check Status',
    submitInquiry: 'Submit Inquiry',
    learnMore: 'Learn More',
    howItWorksTitle: 'Placement Process',
    step1Title: 'Create Student Account',
    step1Description: 'Register with your university email and student ID number.',
    step2Title: 'Submit Dossier & Documents',
    step2Description: 'Upload your Student ID, University Letter, and optional CV (PDF, JPG, or PNG up to 10 MB).',
    step3Title: 'University & OSTA Review',
    step3Description: 'Your university registrar endorses the request (3–7 days), followed by OSTA review (5–10 days).',
    step4Title: 'Receive Placement Letter',
    step4Description: 'Download your signed OSTA placement letter directly from your student dashboard.',
    featuresTitle: 'Why Choose OSTA Internships?',
    feature1Title: 'Real-World Experience',
    feature1Description: 'Work on actual projects with industry professionals.',
    feature2Title: 'Skill Development',
    feature2Description: 'Learn cutting-edge technologies and methodologies.',
    feature3Title: 'Career Growth',
    feature3Description: 'Build your network and advance your career prospects.',
    faqSectionTitle: 'Frequently Asked Questions',
    faqQuestion1: 'Who can apply for an internship?',
    faqAnswer1: 'Undergraduate and postgraduate students enrolled at recognized universities in Ethiopia are eligible, subject to program-specific criteria set by OSTA.',
    faqQuestion2: 'What documents are required?',
    faqAnswer2: 'At minimum: Student ID and University Letter. A CV (PDF) is optional. Check the Apply page for accepted formats and size limits.',
    faqQuestion3: 'How long does approval take?',
    faqAnswer3: 'Reviews are conducted by your university and OSTA. Timing varies, but updates are visible in your dashboard.',
    readyToStart: 'Submit your internship application',
    readyToStartSubtitle: 'Prepare your Student ID and University Letter, then complete your application online.',
    
    // Contact Page
    contactTitle: 'Contact',
    contactSubtitle: 'Get in touch with the Oromia Science and Technology Authority regarding the internship portal.',
    officeInformation: 'Office Information',
    sendMessage: 'Send us a message',
    yourName: 'Your Name',
    yourEmail: 'Your Email',
    subject: 'Subject',
    message: 'Message',
    
    // FAQ Page
    faqPageTitle: 'FAQ',
    faqPageSubtitle: 'Find quick answers about applying, approvals, documents, and more.',
    searchPlaceholder: 'Search questions...',
    allCategories: 'All',
    popularQuestions: 'Popular Questions',
    viewAllFaqs: 'View All FAQs',

    // Header, Footer & Auth
    portalName: 'Internship Portal',
    applicationsClosed: 'Applications Closed',
    quickLinks: 'Quick Links',
    resources: 'Resources',
    register: 'Register',
    termsAndConditions: 'Terms & Conditions',
    cookiePreferences: 'Cookie Preferences',
    connectWithUs: 'Connect With Us',
    institutionalLogin: 'Institutional Login',
    footerTagline: "Empowering Ethiopia's future through technology, innovation, and youth opportunity.",
    footerLocation: 'Finfinne, Ethiopia',
    footerCopyrightUnified: '© 2026 Oromia Science and Technology Authority (OSTA). All rights reserved.',
    roleAdmin: 'Admin',
    roleOstaAdmin: 'OSTA Admin',
    roleStudent: 'Student',

    // Landing Sections
    overviewHeading: 'What to know before applying',
    eligibilityTitle: 'Eligibility',
    eligibilityDesc: 'Open to undergraduate and postgraduate students enrolled at recognized universities in Ethiopia.',
    requiredDocsTitle: 'Required Documents',
    requiredDocsDesc: 'Prepare your Student ID and official University Letter (PDF, JPG, or PNG, up to 10 MB). A CV is optional.',
    reviewPlacementTitle: 'Review & Placement',
    reviewPlacementDesc: 'Your university reviews first (3–7 days), followed by OSTA (5–10 days). Signed placement letters are issued in your dashboard.',
    viewAll: 'View all',
    noActiveNoticesPrefix: 'No active notices at this time. Official intake updates are posted here and on the',
    announcementsPageLink: 'announcements page',
    faqSidebarDesc: 'Eligibility, required documents, and expected review timelines.',
    acceptedFormatsLine: 'Accepted formats: PDF, JPG, PNG (up to 10 MB each)',
    universityReviewTime: 'University Review: 3–7 days',
    ostaReviewTime: 'OSTA Review: 5–10 days',
    officeInquiriesHeading: 'OSTA Office & Inquiries',
    officeInquiriesDesc: 'Oromia Science & Technology Authority, Nifas Silk-Lafto, Addis Ababa.',
    officeAddressLabel: 'Office Address',
    officeAddressShort: 'Nifas Silk-Lafto, Addis Ababa',
    sendInquiryTitle: 'Send an Inquiry',
    inquiryEmailLabel: 'University or Personal Email',
    inquiryPlaceholderName: 'Abebe Kebede',
    inquiryPlaceholderEmail: 'student@university.edu.et',
    inquiryPlaceholderSubject: 'Placement inquiry or document question',
    inquiryPlaceholderMessage: 'Include your university name and application ID if applicable.',
    sendingText: 'Sending…',
    sendMessageBtn: 'Send Message',
    messageSentSuccess: 'Message sent successfully.',
    messageSentError: 'Failed to send message.',

    // Cookie Consent & Map Embed
    cookieSettingsTitle: 'Cookie & Storage Settings',
    cookieBannerPrefix: 'Essential session storage keeps login and applications working. You can also allow language persistence and third-party Google Maps, as described in our',
    cookieBannerAnd: 'and',
    customize: 'Customize',
    essentialOnly: 'Essential Only',
    acceptAll: 'Accept All',
    savePreferences: 'Save Preferences',
    cookieModalTitle: 'Cookie & Storage Preferences',
    cookieModalSubtitle: 'Control optional browser storage and third-party services used on this portal.',
    strictlyNecessary: 'Strictly Necessary',
    strictlyNecessaryDesc: 'Authentication session and your consent record. Required for login, application submission, and tracking.',
    activeStatus: 'Active',
    languagePreferences: 'Language & UI Preferences',
    languagePreferencesDesc: 'Remembers your selected language (English, አማርኛ, Afaan Oromoo) across visits.',
    thirdPartyMaps: 'Third-Party Google Maps',
    thirdPartyMapsDesc: "Loads the embedded Google Map for OSTA's Addis Ababa office, which may set Google cookies.",
    mapAddressFull: 'Oromia Science & Technology Authority, Nifas Silk-Lafto, Addis Ababa',
    mapBlockedDesc: 'The interactive Google Map is paused until third-party map cookies are enabled.',
    loadInteractiveMap: 'Load Interactive Map',
    openInGoogleMaps: 'Open in Google Maps',
    cookieSettingsLink: 'Cookie Settings',
  },
  
  am: {
    // Navigation
    home: 'መነሻ',
    applyNow: 'አሁን ይመዝገቡ',
    trackApplication: 'ማመልከቻ ይከታተሉ',
    announcements: 'ማስታወቂያዎች',
    faq: 'ተደጋጋሚ ጥያቄዎች',
    contact: 'ያግኙን',
    login: 'ግባ',
    logout: 'ውጣ',
    dashboard: 'ዳሽቦርድ',
    
    // Common
    loading: 'በመጫን ላይ...',
    error: 'ስህተት',
    success: 'ተሳክቷል',
    submit: 'አስገባ',
    cancel: 'ሰርዝ',
    save: 'አስቀምጥ',
    edit: 'አርትዕ',
    delete: 'ሰርዝ',
    search: 'ፈልግ',
    filter: 'ማጣሪያ',
    export: 'ወደ ውጭ ላክ',
    download: 'አውርድ',
    upload: 'ስቀል',
    close: 'ዝጋ',
    open: 'ክፈት',
    view: 'ተመልከት',
    back: 'ተመለስ',
    next: 'ቀጣይ',
    previous: 'ቀዳሚ',
    confirm: 'አረጋግጥ',
    yes: 'አዎ',
    no: 'አይ',
    
    // Application
    applicationForm: 'የማመልከቻ ቅጽ',
    personalInformation: 'የግል መረጃ',
    documents: 'ሰነዶች',
    review: 'ግምገማ',
    fullName: 'ሙሉ ስም',
    studentId: 'የተማሪ መለያ',
    email: 'ኢሜይል',
    phone: 'ስልክ',
    university: 'ዩኒቨርሲቲ',
    department: 'ክፍል',
    status: 'ሁኔታ',
    applicationId: 'የማመልከቻ መለያ',
    submissionDate: 'የማስገባት ቀን',
    reviewDate: 'የግምገማ ቀን',
    
    // Documents
    studentIdDocument: 'የተማሪ መለያ ሰነድ',
    universityLetter: 'የዩኒቨርሲቲ ደብዳቤ',
    cvResume: 'ሲቪ/ሪዝዩሜ',
    uploadDocument: 'ሰነድ ስቀል',
    downloadSummary: 'ማጠቃለያ አውርድ',
    documentRequired: 'አስፈላጊ',
    documentOptional: 'አማራጭ',
    
    // Status
    pending: 'በመጠባበቅ ላይ',
    approved: 'ተቀባይነት አግኝቷል',
    rejected: 'ውድቅ ሆኗል',
    submitted: 'ተላክ',
    draft: 'ረቂቅ',
    underReview: 'በግምገማ ላይ',
    
    // Admin
    adminDashboard: 'የአስተዳዳሪ ዳሽቦርድ',
    manageApplications: 'ማመልከቻዎችን አስተዳድር',
    manageUniversities: 'ዩኒቨርሲቲዎችን አስተዳድር',
    manageStudents: 'ተማሪዎችን አስተዳድር',
    systemSettings: 'የስርዓት ቅንብሮች',
    profileSettings: 'የመገለጫ ቅንብሮች',
    statistics: 'ስታቲስቲክስ',
    totalApplications: 'ጠቅላላ ማመልከቻዎች',
    totalStudents: 'ጠቅላላ ተማሪዎች',
    totalUniversities: 'ጠቅላላ ዩኒቨርሲቲዎች',
    recentActivity: 'የቅርብ ጊዜ እንቅስቃሴ',
    
    // Form Fields
    firstName: 'የመጀመሪያ ስም',
    lastName: 'የአባት ስም',
    dateOfBirth: 'የልደት ቀን',
    gender: 'ጾታ',
    address: 'አድራሻ',
    city: 'ከተማ',
    region: 'ክልል',
    postalCode: 'የፖስታ ኮድ',
    emergencyContact: 'የአደጋ ጊዜ ተገናኝ',
    academicYear: 'የትምህርት ዓመት',
    gpa: 'ጂፒኤ',
    
    // Messages
    applicationSubmitted: 'ማመልከቻዎ በተሳካ ሁኔታ ተላክ።',
    applicationApproved: 'ማመልከቻዎ ተቀባይነት አግኝቷል።',
    applicationRejected: 'ማመልከቻዎ ውድቅ ሆኗል።',
    documentUploaded: 'ሰነድ በተሳካ ሁኔታ ተስቀል።',
    profileUpdated: 'መገለጫ በተሳካ ሁኔታ ተዘመን።',
    passwordChanged: 'የይለፍ ቃል በተሳካ ሁኔታ ተቀየረ።',
    invalidCredentials: 'ትክክል ያልሆነ ኢሜይል ወይም የይለፍ ቃል።',
    sessionExpired: 'የእርስዎ ክፍለ ጊዜ አልቋል። እባክዎ እንደገና ይግቡ።',
    networkError: 'የአውታረ መረብ ስህተት። ግንኙነትዎን ይፈትሹ።',
    fileUploadError: 'ፋይል መስቀል አልተሳካም። እባክዎ እንደገና ይሞክሩ።',
    fileTooLarge: 'የፋይል መጠን በጣም ትልቅ ነው። ከፍተኛ መጠን 10MB ነው።',
    invalidFileType: 'ትክክል ያልሆነ የፋይል አይነት። እባክዎ PDF፣ DOC ወይም ምስል ፋይሎች ይስቀሉ።',
    
    // Validation
    fieldRequired: 'ይህ መስክ አስፈላጊ ነው።',
    invalidEmail: 'እባክዎ ትክክለኛ ኢሜይል አድራሻ ያስገቡ።',
    invalidPhone: 'እባክዎ ትክክለኛ ስልክ ቁጥር ያስገቡ።',
    passwordTooShort: 'የይለፍ ቃል ቢያንስ 8 ቁምፊዎች ሊኖረው ይገባል።',
    passwordMismatch: 'የይለፍ ቃሎች አይዛመዱም።',
    
    // Time & Dates
    today: 'ዛሬ',
    yesterday: 'ትናንት',
    tomorrow: 'ነገ',
    thisWeek: 'በዚህ ሳምንት',
    thisMonth: 'በዚህ ወር',
    thisYear: 'በዚህ ዓመት',
    
    // System
    systemName: 'የኦሮሚያ ኢንተርንሺፕ አስተዳደር ስርዓት',
    welcomeMessage: 'ወደ ኦሮሚያ ሳይንስ እና ቴክኖሎጂ ባለስልጣን ኢንተርንሺፕ ፖርታል እንኳን በደህና መጡ',
    footerCopyright: '© 2025 ኦሮሚያ ሳይንስ እና ቴክኖሎጂ ባለስልጣን። ሁሉም መብቶች የተጠበቁ ናቸው።',
    privacyPolicy: 'የግላዊነት ፖሊሲ',
    termsOfService: 'የአገልግሎት ውሎች',
    aboutUs: 'ስለ እኛ',
    howItWorks: 'እንዴት እንደሚሰራ',
    support: 'ድጋፍ',
    
    // Homepage Content
    heroTitle: 'የኦስታ የተማሪዎች ኢንተርንሺፕ',
    heroSubtitle: 'ለዩኒቨርሲቲ ምደባ ያመልክቱ እና የማጽደቅ ሂደቱን በመስመር ላይ ይከታተሉ።',
    getStarted: 'ለኢንተርንሺፕ ያመልክቱ',
    startApplication: 'ማመልከቻ ይጀምሩ',
    checkStatus: 'ሁኔታ ይፈትሹ',
    submitInquiry: 'ጥያቄ ይላኩ',
    learnMore: 'ተጨማሪ ይወቁ',
    howItWorksTitle: 'እንዴት እንደሚሰራ',
    step1Title: '1. መለያ ይፍጠሩ',
    step1Description: 'የዩኒቨርሲቲ ምስክርዎችን በመጠቀም እንደ ተማሪ ይመዝገቡ።',
    step2Title: '2. ማመልከቻ ይሙሉ',
    step2Description: 'ዝርዝሮችዎን ይሙሉ እና የሚያስፈልጉ ሰነዶች ይስቀሉ።',
    step3Title: '3. ግምገማ እና ማጽደቅ',
    step3Description: 'ዩኒቨርሲቲ እና ኦስታ ማስገቢያዎን ይገመግማሉ።',
    step4Title: '4. ኢንተርንሺፕ ይጀምሩ',
    step4Description: 'ምደባ ይቀበሉ እና የኢንተርንሺፕ ጉዞዎን ይጀምሩ።',
    featuresTitle: 'ለምን ኦስታ ኢንተርንሺፕ ይምረጡ?',
    feature1Title: 'የገሃዱ ዓለም ልምድ',
    feature1Description: 'ከኢንዱስትሪ ባለሙያዎች ጋር በተግባራዊ ፕሮጀክቶች ላይ ይሰሩ።',
    feature2Title: 'የክህሎት ልማት',
    feature2Description: 'ዘመናዊ ቴክኖሎጂዎችን እና ዘዴዎችን ይማሩ።',
    feature3Title: 'የሙያ እድገት',
    feature3Description: 'ኔትወርክዎን ይገንቡ እና የሙያ እድሎችዎን ያሳድጉ።',
    faqSectionTitle: 'ተደጋጋሚ ጥያቄዎች',
    faqQuestion1: 'ማን ለኢንተርንሺፕ ማመልከት ይችላል?',
    faqAnswer1: 'በኢትዮጵያ ውስጥ በተመሰከሩ ዩኒቨርሲቲዎች የተመዘገቡ የመጀመሪያ ዲግሪ እና የድህረ ምረቃ ተማሪዎች በኦስታ የተቀመጡ የፕሮግራም ልዩ መስፈርቶች መሰረት ማመልከት ይችላሉ።',
    faqQuestion2: 'ምን ሰነዶች ያስፈልጋሉ?',
    faqAnswer2: 'ቢያንስ፦ የተማሪ መለያ እና የዩኒቨርሲቲ ደብዳቤ። ሲቪ (ፒዲኤፍ) አማራጭ ነው። የተቀበሉ ቅርጸቶችን እና የመጠን ገደቦችን ለማወቅ የማመልከቻ ገጹን ይመልከቱ።',
    faqQuestion3: 'ማጽደቅ ምን ያህል ጊዜ ይወስዳል?',
    faqAnswer3: 'ግምገማዎች በዩኒቨርሲቲዎ እና በኦስታ ይካሄዳሉ። ጊዜ ይለያያል፣ ነገር ግን ዝማኔዎች በዳሽቦርድዎ ውስጥ ይታያሉ።',
    readyToStart: 'የኢንተርንሺፕ ጉዞዎን ለመጀመር ዝግጁ ነዎት?',
    readyToStartSubtitle: 'መለያዎን ይፍጠሩ እና ዛሬ ማመልከቻዎን ያስገቡ።',
    
    // Contact Page
    contactTitle: 'ያግኙን',
    contactSubtitle: 'ስለ ኢንተርንሺፕ ፖርታል ከኦሮሚያ ሳይንስ እና ቴክኖሎጂ ባለስልጣን ጋር ይገናኙ።',
    officeInformation: 'የቢሮ መረጃ',
    sendMessage: 'መልእክት ይላኩልን',
    yourName: 'ስምዎ',
    yourEmail: 'ኢሜይልዎ',
    subject: 'ርዕስ',
    message: 'መልእክት',
    
    // FAQ Page
    faqPageTitle: 'ተደጋጋሚ ጥያቄዎች',
    faqPageSubtitle: 'ስለ ማመልከት፣ ማጽደቅ፣ ሰነዶች እና ሌሎችም ፈጣን መልሶች ያግኙ።',
    searchPlaceholder: 'ጥያቄዎችን ይፈልጉ...',
    allCategories: 'ሁሉም',
    popularQuestions: 'ተወዳጅ ጥያቄዎች',
    viewAllFaqs: 'ሁሉንም ተደጋጋሚ ጥያቄዎች ይመልከቱ',

    // Header, Footer & Auth
    portalName: 'የኢንተርንሺፕ ፖርታል',
    applicationsClosed: 'ማመልከቻ ተዘግቷል',
    quickLinks: 'ፈጣን አገናኞች',
    resources: 'መረጃዎች',
    register: 'ተመዝገብ',
    termsAndConditions: 'ውሎች እና ሁኔታዎች',
    cookiePreferences: 'የኩኪ ምርጫዎች',
    connectWithUs: 'ከእኛ ጋር ይገናኙ',
    institutionalLogin: 'የተቋም መግቢያ',
    footerTagline: 'በቴክኖሎጂ፣ በፈጠራ እና በወጣቶች ዕድል የኢትዮጵያን ወደፊት ማብቃት።',
    footerLocation: 'ፊንፊኔ፣ ኢትዮጵያ',
    footerCopyrightUnified: '© 2026 ኦሮሚያ ሳይንስ እና ቴክኖሎጂ ባለስልጣን (OSTA)። ሁሉም መብቶች የተጠበቁ ናቸው።',
    roleAdmin: 'አስተዳዳሪ',
    roleOstaAdmin: 'የኦስታ አስተዳዳሪ',
    roleStudent: 'ተማሪ',

    // Landing Sections
    overviewHeading: 'ከማመልከትዎ በፊት ማወቅ ያለብዎት',
    eligibilityTitle: 'ብቁነት',
    eligibilityDesc: 'በኢትዮጵያ ውስጥ በታወቁ ዩኒቨርሲቲዎች የተመዘገቡ የመጀመሪያ ዲግሪ እና የድህረ ምረቃ ተማሪዎች ማመልከት ይችላሉ።',
    requiredDocsTitle: 'የሚያስፈልጉ ሰነዶች',
    requiredDocsDesc: 'የተማሪ መለያዎን እና የዩኒቨርሲቲ ኦፊሴላዊ ደብዳቤ (PDF፣ JPG ወይም PNG እስከ 10 MB) ያዘጋጁ። ሲቪ አማራጭ ነው።',
    reviewPlacementTitle: 'ግምገማ እና ምደባ',
    reviewPlacementDesc: 'በመጀመሪያ ዩኒቨርሲቲዎ (3–7 ቀናት)፣ ቀጥሎም ኦስታ (5–10 ቀናት) ይገመግማሉ። የተፈረመ የምደባ ደብዳቤ በዳሽቦርድዎ ይደርስዎታል።',
    viewAll: 'ሁሉንም ይመልከቱ',
    noActiveNoticesPrefix: 'በአሁኑ ጊዜ የወጡ ማስታወቂያዎች የሉም። ኦፊሴላዊ መረጃዎች እዚህ እና በ',
    announcementsPageLink: 'ማስታወቂያዎች ገጽ',
    faqSidebarDesc: 'ብቁነት፣ የሚያስፈልጉ ሰነዶች እና የግምገማ ጊዜያት።',
    acceptedFormatsLine: 'ተቀባይነት ያላቸው ቅርጸቶች፦ PDF፣ JPG፣ PNG (እያንዳንዱ እስከ 10 MB)',
    universityReviewTime: 'የዩኒቨርሲቲ ግምገማ፦ 3–7 ቀናት',
    ostaReviewTime: 'የኦስታ ግምገማ፦ 5–10 ቀናት',
    officeInquiriesHeading: 'የኦስታ ቢሮ እና ጥያቄዎች',
    officeInquiriesDesc: 'ኦሮሚያ ሳይንስ እና ቴክኖሎጂ ባለስልጣን፣ ንፋስ ስልክ ላፍቶ፣ አዲስ አበባ።',
    officeAddressLabel: 'የቢሮ አድራሻ',
    officeAddressShort: 'ንፋስ ስልክ ላፍቶ፣ አዲስ አበባ',
    sendInquiryTitle: 'ጥያቄ ይላኩ',
    inquiryEmailLabel: 'የዩኒቨርሲቲ ወይም የግል ኢሜይል',
    inquiryPlaceholderName: 'አበበ ከበደ',
    inquiryPlaceholderEmail: 'student@university.edu.et',
    inquiryPlaceholderSubject: 'የምደባ ወይም የሰነድ ጥያቄ',
    inquiryPlaceholderMessage: 'የዩኒቨርሲቲዎን ስም እና ካለዎት የማመልከቻ መለያዎን ያካትቱ።',
    sendingText: 'በመላክ ላይ…',
    sendMessageBtn: 'መልእክት ላክ',
    messageSentSuccess: 'መልእክቱ በተሳካ ሁኔታ ተልኳል።',
    messageSentError: 'መልእክቱን መላክ አልተሳካም።',

    // Cookie Consent & Map Embed
    cookieSettingsTitle: 'የኩኪ እና ማከማቻ ቅንብሮች',
    cookieBannerPrefix: 'መግቢያ እና ማመልከቻዎች እንዲሰሩ አስፈላጊ ክፍለ-ጊዜ ማከማቻ እንጠቀማለን። የቋንቋ ምርጫ እና የሶስተኛ ወገን Google Maps እንዲሁ መፍቀድ ይችላሉ፤ ዝርዝሩን በ',
    cookieBannerAnd: 'እና በ',
    customize: 'አስተካክል',
    essentialOnly: 'አስፈላጊ ብቻ',
    acceptAll: 'ሁሉንም ተቀበል',
    savePreferences: 'ምርጫዎችን አስቀምጥ',
    cookieModalTitle: 'የኩኪ እና ማከማቻ ምርጫዎች',
    cookieModalSubtitle: 'በዚህ ፖርታል ላይ የሚሰሩ አማራጭ የአሳሽ ማከማቻዎችን እና የሶስተኛ ወገን አገልግሎቶችን ይቆጣጠሩ።',
    strictlyNecessary: 'በጥብቅ አስፈላጊ',
    strictlyNecessaryDesc: 'የማረጋገጫ ክፍለ-ጊዜ እና የፈቃድ መዝገብዎ። ለመግባት፣ ለማመልከት እና ለመከታተል ያስፈልጋል።',
    activeStatus: 'ንቁ',
    languagePreferences: 'የቋንቋ እና የገጽ ምርጫዎች',
    languagePreferencesDesc: 'የመረጡትን ቋንቋ (English, አማርኛ, Afaan Oromoo) በቀጣይ ጉብኝቶች ያስታውሳል።',
    thirdPartyMaps: 'የሶስተኛ ወገን Google Maps',
    thirdPartyMapsDesc: 'የኦስታን አዲስ አበባ ቢሮ ካርታ ያሳያል፤ Google ኩኪዎችን ሊያስቀምጥ ይችላል።',
    mapAddressFull: 'ኦሮሚያ ሳይንስ እና ቴክኖሎጂ ባለስልጣን፣ ንፋስ ስልክ ላፍቶ፣ አዲስ አበባ',
    mapBlockedDesc: 'የሶስተኛ ወገን ካርታ ኩኪዎች እስኪፈቀዱ ድረስ ተንቀሳቃሽ ካርታው ታግዷል።',
    loadInteractiveMap: 'ካርታውን ጫን',
    openInGoogleMaps: 'በGoogle Maps ክፈት',
    cookieSettingsLink: 'የኩኪ ቅንብሮች',
  },
  
  om: {
    // Navigation
    home: 'Mana',
    applyNow: 'Amma Iyyaadhu',
    trackApplication: 'Iyyannoo Hordofi',
    announcements: 'Beeksisaawwan',
    faq: 'Gaaffiwwan Gaafataman',
    contact: 'Nu Qunnamaa',
    login: 'Seeni',
    logout: 'Baʼi',
    dashboard: 'Gabatee Hojii',
    
    // Common
    loading: 'Fe\'aa jira...',
    error: 'Dogoggora',
    success: 'Milkaaʼe',
    submit: 'Galchi',
    cancel: 'Dhiisi',
    save: 'Olkaaʼi',
    edit: 'Fooyyessi',
    delete: 'Haqi',
    search: 'Barbaadi',
    filter: 'Calaluu',
    export: 'Gad Baasi',
    download: 'Buufadhu',
    upload: 'Olkaaʼi',
    close: 'Cufi',
    open: 'Bani',
    view: 'Ilaali',
    back: 'Duubatti',
    next: 'Itti Aanu',
    previous: 'Dura',
    confirm: 'Mirkaneessi',
    yes: 'Eeyyee',
    no: 'Lakki',
    
    // Application
    applicationForm: 'Unka Iyyannoo',
    personalInformation: 'Odeeffannoo Dhuunfaa',
    documents: 'Ragaalee',
    review: 'Gamaaggama',
    fullName: 'Maqaa Guutuu',
    studentId: 'Lakkoofsa Barataa',
    email: 'Imeelii',
    phone: 'Bilbilaa',
    university: 'Yuunivarsiitii',
    department: 'Damee',
    status: 'Haala',
    applicationId: 'Lakkoofsa Iyyannoo',
    submissionDate: 'Guyyaa Galchuu',
    reviewDate: 'Guyyaa Gamaaggamaa',
    
    // Documents
    studentIdDocument: 'Ragaa Lakkoofsa Barataa',
    universityLetter: 'Xalayaa Yuunivarsiitii',
    cvResume: 'Seenaa Jireenyaa',
    uploadDocument: 'Ragaa Olkaaʼi',
    downloadSummary: 'Cuunfaa Buufadhu',
    documentRequired: 'Barbaachisaa',
    documentOptional: 'Filannoo',
    
    // Status
    pending: 'Eegaa jira',
    approved: 'Fudhatame',
    rejected: 'Gatame',
    submitted: 'Ergame',
    draft: 'Qabatamaa',
    underReview: 'Gamaaggama Keessa',
    
    // Admin
    adminDashboard: 'Gabatee Bulchaa',
    manageApplications: 'Iyyannoowwan Bulchi',
    manageUniversities: 'Yuunivarsiitiileen Bulchi',
    manageStudents: 'Barattootaa Bulchi',
    systemSettings: 'Qindaʼina Sirna',
    profileSettings: 'Qindaʼina Agarsiisa',
    statistics: 'Istaatiistiksii',
    totalApplications: 'Iyyannoo Hundaa',
    totalStudents: 'Barattoota Hundaa',
    totalUniversities: 'Yuunivarsiitii Hundaa',
    recentActivity: 'Sochiiwwan Dhiyeenyaa',
    
    // Form Fields
    firstName: 'Maqaa Jalqabaa',
    lastName: 'Maqaa Abbaa',
    dateOfBirth: 'Guyyaa Dhaloota',
    gender: 'Saala',
    address: 'Teessoo',
    city: 'Magaalaa',
    region: 'Naannoo',
    postalCode: 'Koodii Poostaa',
    emergencyContact: 'Qunnamtii Balaa',
    academicYear: 'Waggaa Barnootaa',
    gpa: 'Qabxii Dimshaashaa',
    
    // Messages
    applicationSubmitted: 'Iyyannoon keessan milkaaʼinaan ergame.',
    applicationApproved: 'Iyyannoon keessan fudhatame.',
    applicationRejected: 'Iyyannoon keessan gatame.',
    documentUploaded: 'Ragaan milkaaʼinaan olkaʼe.',
    profileUpdated: 'Agarsiisni milkaaʼinaan haaromfame.',
    passwordChanged: 'Jecha icciitii milkaaʼinaan jijjiirame.',
    invalidCredentials: 'Imeelii ykn jecha icciitii sirrii miti.',
    sessionExpired: 'Yeroon keessan xumurame. Maaloo ammas seenaa.',
    networkError: 'Dogoggora networkii. Walitti dhufeenya keessan sakattaʼaa.',
    fileUploadError: 'Faayilii olkaʼuun hin milkoofne. Maaloo ammas yaali.',
    fileTooLarge: 'Hammantaan faayilii baayʼee guddaa dha. Hammantaan olaanaan 10MB dha.',
    invalidFileType: 'Gosa faayilii sirrii miti. Maaloo faayiloota PDF, DOC ykn suuraa olkaaʼi.',
    
    // Validation
    fieldRequired: 'Dirreen kun barbaachisaa dha.',
    invalidEmail: 'Maaloo teessoo imeelii sirrii galchaa.',
    invalidPhone: 'Maaloo lakkoofsa bilbilaa sirrii galchaa.',
    passwordTooShort: 'Jecha icciitii yoo xiqqaate arfii 8 qabaachuu qaba.',
    passwordMismatch: 'Jechoonni icciitii hin walsimman.',
    
    // Time & Dates
    today: 'Har\'a',
    yesterday: 'Kaleessa',
    tomorrow: 'Bor',
    thisWeek: 'Torban Kana',
    thisMonth: 'Ji\'a Kana',
    thisYear: 'Waggaa Kana',
    
    // System
    systemName: 'Sirna Bulchiinsa Internship Oromiyaa',
    welcomeMessage: 'Gara Portal Internship Abbaa Aangoo Saayinsii fi Teknooloojii Oromiyaa baga nagaan dhuftan',
    footerCopyright: '© 2025 Abbaa Aangoo Saayinsii fi Teknooloojii Oromiyaa. Mirgi hundi eegame.',
    privacyPolicy: 'Imaammata Dhuunfaa',
    termsOfService: 'Haalota Tajaajilaa',
    aboutUs: 'Waaʼee Keenya',
    howItWorks: 'Akkamitti Akka Hojjetu',
    support: 'Deeggarsa',
    
    // Homepage Content
    heroTitle: 'Internship Barattootaa OSTA',
    heroSubtitle: 'Ramaddii yuunivarsiitii iyyaadhaa fi adeemsa mirkaneessaa toora intarneetiin hordofaa.',
    getStarted: 'Internshipiif Iyyaadhu',
    startApplication: 'Iyyannoo Jalqabi',
    checkStatus: 'Haala Sakattaʼi',
    submitInquiry: 'Gaaffii Galchi',
    learnMore: 'Dabalataan Beeki',
    howItWorksTitle: 'Akkamitti Akka Hojjetu',
    step1Title: '1. Herrega Uumi',
    step1Description: 'Ragaa yuunivarsiitii keetiin akka barataatti galmeeffadhu.',
    step2Title: '2. Iyyannoo Guuti',
    step2Description: 'Bal\'ina kee guutii fi ragaalee barbaachisan olkaaʼi.',
    step3Title: '3. Gamaaggamaa fi Fudhatama',
    step3Description: 'Yuunivarsiitii fi OSTA galchii kee ni gamaaggamu.',
    step4Title: '4. Internship Jalqabi',
    step4Description: 'Ramaddii fudhattee imala internship keetii jalqabi.',
    featuresTitle: 'Maaliif Internship OSTA Filachuu Qabda?',
    feature1Title: 'Muuxannoo Addunyaa Dhugaa',
    feature1Description: 'Ogeeyyii industirii waliin pirojektii dhugaa irratti hojjedhu.',
    feature2Title: 'Guddina Dandeettii',
    feature2Description: 'Teknooloojii fi mala ammayyaa baradhu.',
    feature3Title: 'Guddina Hojii',
    feature3Description: 'Networkii kee ijaarrattee carraa hojii keetii guddisi.',
    faqSectionTitle: 'Gaaffiwwan Gaafataman',
    faqQuestion1: 'Eenyutu internshipiif iyyachuu dandaʼa?',
    faqAnswer1: 'Barattoonni digrii jalqabaa fi digrii lammaffaa yuunivarsiitii beekamoo Itoophiyaa keessatti galmeeffaman ulaagaa addaa sagantaa OSTA jalatti iyyachuu dandaʼu.',
    faqQuestion2: 'Ragaaleen akkamii barbaachisu?',
    faqAnswer2: 'Yoo xiqqaate: Lakkoofsa Barataa fi Xalayaa Yuunivarsiitii. CV (PDF) filannoo dha. Bifa fudhatamanii fi daangaa hammantaa beekuuf fuula Iyyannoo ilaali.',
    faqQuestion3: 'Fudhatamni yeroo hammam fudhata?',
    faqAnswer3: 'Gamaaggamni yuunivarsiitii keetii fi OSTA irraa ni raawwatama. Yeroon garaagarummaa qaba, garuu fooyaʼinsi gabatee hojii kee keessatti ni mulʼata.',
    readyToStart: 'Imala internship keetii jalqabuuf qophaaʼaa?',
    readyToStartSubtitle: 'Herrega kee uumii fi har\'a iyyannoo kee galchi.',
    
    // Contact Page
    contactTitle: 'Nu Qunnamaa',
    contactSubtitle: 'Waaʼee portal internship Abbaa Aangoo Saayinsii fi Teknooloojii Oromiyaa waliin qunnamaa.',
    officeInformation: 'Odeeffannoo Waajjiraa',
    sendMessage: 'Ergaa nuu ergaa',
    yourName: 'Maqaa Keetii',
    yourEmail: 'Imeelii Keetii',
    subject: 'Mata Duree',
    message: 'Ergaa',
    
    // FAQ Page
    faqPageTitle: 'Gaaffiwwan Gaafataman',
    faqPageSubtitle: 'Waaʼee iyyachuu, fudhatama, ragaalee fi kanneen biroo deebii saffisaa argadhaa.',
    searchPlaceholder: 'Gaaffiwwan barbaadi...',
    allCategories: 'Hunda',
    popularQuestions: 'Gaaffiwwan Jaallataman',
    viewAllFaqs: 'Gaaffiwwan Gaafataman Hunda Ilaali',

    // Header, Footer & Auth
    portalName: 'Poortaalii Internship',
    applicationsClosed: 'Iyyannoon Cufameera',
    quickLinks: 'Geessituuwwan Ariifachiisaa',
    resources: 'Qabeenyaalee',
    register: 'Galmaaʼi',
    termsAndConditions: 'Haalotaa fi Dambiiwwan',
    cookiePreferences: 'Filannoowwan Kuukii',
    connectWithUs: 'Nu Qunnamaa',
    institutionalLogin: 'Seensa Dhaabbataa',
    footerTagline: 'Teknooloojii, kalaqaa fi carraa dargaggootaan egeree Itoophiyaa cimsuu.',
    footerLocation: 'Finfinnee, Itoophiyaa',
    footerCopyrightUnified: '© 2026 Abbaa Aangoo Saayinsii fi Teknooloojii Oromiyaa (OSTA). Mirgi hundi eegame.',
    roleAdmin: 'Bulchaa',
    roleOstaAdmin: 'Bulchaa OSTA',
    roleStudent: 'Barataa',

    // Landing Sections
    overviewHeading: 'Iyyachuu dura waan beekuu qabdu',
    eligibilityTitle: 'Ulaagaa',
    eligibilityDesc: 'Barattoota digrii jalqabaa fi lammaffaa yuunivarsiitiiwwan beekamoo Itoophiyaa keessatti galmaaʼaniif banaa dha.',
    requiredDocsTitle: 'Ragaalee Barbaachisan',
    requiredDocsDesc: 'Lakkoofsa Barataa fi Xalayaa Yuunivarsiitii (PDF, JPG, ykn PNG hanga 10 MB) qopheeffadhu. CVn filannoo dha.',
    reviewPlacementTitle: 'Gamaaggamaa fi Ramaddii',
    reviewPlacementDesc: 'Dursa yuunivarsiitiin kee (guyyoota 3–7), itti aansee OSTA (guyyoota 5–10) ni gamaaggama. Xalayaan ramaddii gabatee hojii kee keessatti siif kennama.',
    viewAll: 'Hunda ilaali',
    noActiveNoticesPrefix: 'Yeroo ammaa beeksisni haaraan hin jiru. Odeeffannoon waajjiraa asitti fi',
    announcementsPageLink: 'fuula beeksisaawwan irratti',
    faqSidebarDesc: 'Ulaagaa, ragaalee barbaachisan, fi yeroo gamaaggamaa eegamu.',
    acceptedFormatsLine: 'Bifa fudhatamu: PDF, JPG, PNG (tokkoon tokkoon hanga 10 MB)',
    universityReviewTime: 'Gamaaggama Yuunivarsiitii: guyyoota 3–7',
    ostaReviewTime: 'Gamaaggama OSTA: guyyoota 5–10',
    officeInquiriesHeading: 'Waajjira OSTA fi Gaaffilee',
    officeInquiriesDesc: 'Abbaa Aangoo Saayinsii fi Teknooloojii Oromiyaa, Nifaas Silk-Laaftoo, Finfinnee.',
    officeAddressLabel: 'Teessoo Waajjiraa',
    officeAddressShort: 'Nifaas Silk-Laaftoo, Finfinnee',
    sendInquiryTitle: 'Gaaffii Ergi',
    inquiryEmailLabel: 'Imeelii Yuunivarsiitii ykn Dhuunfaa',
    inquiryPlaceholderName: 'Abebe Kebede',
    inquiryPlaceholderEmail: 'student@university.edu.et',
    inquiryPlaceholderSubject: 'Gaaffii ramaddii ykn ragaa',
    inquiryPlaceholderMessage: 'Maqaa yuunivarsiitii keetii fi yoo qabaatte lakkoofsa iyyannoo kee dabali.',
    sendingText: 'Ergamaa jira…',
    sendMessageBtn: 'Ergaa Ergi',
    messageSentSuccess: 'Ergaan milkaaʼinaan ergameera.',
    messageSentError: 'Ergaa erguun hin milkoofne.',

    // Cookie Consent & Map Embed
    cookieSettingsTitle: 'Qindaaʼina Kuukii fi Kuusaa',
    cookieBannerPrefix: 'Seensaa fi iyyannoowwan hojjechiisuuf kuusaa barbaachisaa ni fayyadamna. Kuusaa filannoo afaanii fi Google Maps qaama sadaffaa akkaataa',
    cookieBannerAnd: 'fi',
    customize: 'Sirreessi',
    essentialOnly: 'Barbaachisaa Qofa',
    acceptAll: 'Hunda Fudhadhu',
    savePreferences: 'Filannoowwan Olkaaʼi',
    cookieModalTitle: 'Filannoowwan Kuukii fi Kuusaa',
    cookieModalSubtitle: 'Kuusaa biraawuzarii filannoo fi tajaajiloota qaama sadaffaa poortaalii kana irratti toʼadhu.',
    strictlyNecessary: 'Baayʼee Barbaachisaa',
    strictlyNecessaryDesc: 'Seensa mirkaneessaa fi galmee hayyama keetii. Seenuu, iyyachuu fi hordofuuf dirqama.',
    activeStatus: 'Hojjechaa jira',
    languagePreferences: 'Filannoowwan Afaanii fi Mulʼataa',
    languagePreferencesDesc: 'Afaan filatte (English, አማርኛ, Afaan Oromoo) daawwannaa itti aanuuf ni yaadata.',
    thirdPartyMaps: 'Google Maps Qaama Sadaffaa',
    thirdPartyMapsDesc: 'Kaartaa waajjira OSTA Finfinnee ni feʼa; kuukii Google kaaʼuu dandaʼa.',
    mapAddressFull: 'Abbaa Aangoo Saayinsii fi Teknooloojii Oromiyaa, Nifaas Silk-Laaftoo, Finfinnee',
    mapBlockedDesc: 'Hanga kuukiin kaartaa qaama sadaffaa hayyamamutti kaartaan sochoʼu dhaabbatee jira.',
    loadInteractiveMap: 'Kaartaa Feʼi',
    openInGoogleMaps: 'Google Maps Keessatti Bani',
    cookieSettingsLink: 'Qindaaʼina Kuukii',
  },
};

export const getTranslation = (lang: Language, key: keyof Translations): string => {
  return translations[lang][key] || translations.en[key];
};
