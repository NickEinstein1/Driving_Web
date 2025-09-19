// Site configuration - all hardcoded content should be moved here
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || 'BRIDGE DRIVING SCHOOL',
  description: process.env.NEXT_PUBLIC_SITE_DESCRIPTION || 'Professional driving school with experienced instructors',
  url: process.env.NEXT_PUBLIC_BASE_URL || 'https://bridgedrivingschool.com',
  
  // Contact Information
  contact: {
    phone: process.env.NEXT_PUBLIC_PHONE || '(555) 123-4567',
    email: process.env.NEXT_PUBLIC_EMAIL || 'info@bridgedrivingschool.com',
    address: process.env.NEXT_PUBLIC_ADDRESS || '123 Main Street, City, State 12345',
    hours: process.env.NEXT_PUBLIC_HOURS || 'Mon-Fri: 8AM-6PM, Sat: 9AM-4PM, Sun: Closed',
  },

  // Social Media
  social: {
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || '#',
    twitter: process.env.NEXT_PUBLIC_X_URL || process.env.NEXT_PUBLIC_TWITTER_URL || '#',
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || '#',
    twitterHandle: process.env.NEXT_PUBLIC_X_HANDLE || process.env.NEXT_PUBLIC_TWITTER_HANDLE || '@BridgeDrivingSchool',
  },

  // SEO
  seo: {
    keywords: process.env.NEXT_PUBLIC_SEO_KEYWORDS || 'driving school, driving lessons, driving instructor, learn to drive',
    googleVerification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || '',
    yandexVerification: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || '',
    yahooVerification: process.env.NEXT_PUBLIC_YAHOO_VERIFICATION || '',
  },

  // Business Information
  business: {
    foundedYear: process.env.NEXT_PUBLIC_FOUNDED_YEAR || '2010',
    yearsOfExperience: process.env.NEXT_PUBLIC_YEARS_EXPERIENCE || '14+',
    studentsTrained: process.env.NEXT_PUBLIC_STUDENTS_TRAINED || '5,000+',
    passRate: process.env.NEXT_PUBLIC_PASS_RATE || '95%',
    certifiedInstructors: process.env.NEXT_PUBLIC_CERTIFIED_INSTRUCTORS || '12',
  },

  // Navigation
  navigation: {
    main: [
      { name: 'Home', href: '/' },
      { name: 'About', href: '/about' },
      { name: 'Courses', href: '/courses' },
      { name: 'Instructors', href: '/instructors' },
      { name: 'Pricing', href: '/pricing' },
      { name: 'Contact', href: '/contact' },
    ],
    legal: [
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
      { name: 'Cookie Policy', href: '/cookies' },
    ],
  },
};

export default siteConfig;
