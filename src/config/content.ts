// Content configuration - testimonials, FAQs, and other dynamic content
export const contentConfig = {
  // Homepage Hero
  hero: {
    title: process.env.NEXT_PUBLIC_HERO_TITLE || 'Learn to Drive with Confidence',
    subtitle: process.env.NEXT_PUBLIC_HERO_SUBTITLE || 'Professional driving instruction with experienced, certified instructors. Start your journey to safe, confident driving today.',
    ctaText: process.env.NEXT_PUBLIC_HERO_CTA || 'Book Your First Lesson',
  },

  // Mission Statement
  mission: {
    title: 'Our Mission',
    content: `At ${process.env.NEXT_PUBLIC_SITE_NAME || 'BRIDGE DRIVING SCHOOL'}, we believe that learning to drive is more than just passing a test—it's about developing the skills, confidence, and responsibility needed to be a safe driver for life.`,
    additionalContent: 'Our comprehensive approach combines traditional driving instruction with modern teaching methods, ensuring our students are well-prepared for both their driving test and real-world driving situations.',
  },

  // Company Values
  values: [
    {
      title: 'Safety First',
      description: 'We prioritize safety above all else, ensuring every student learns defensive driving techniques and develops responsible driving habits.',
    },
    {
      title: 'Professional Excellence',
      description: 'Our certified instructors bring years of experience and maintain the highest standards of professional driving education.',
    },
    {
      title: 'Personalized Learning',
      description: 'We tailor our instruction to each student\'s learning style and pace, ensuring everyone receives the attention they deserve.',
    },
    {
      title: 'Proven Results',
      description: 'With a high pass rate and thousands of successful graduates, our track record speaks for itself.',
    },
  ],

  // Company Timeline/Milestones
  milestones: [
    {
      year: process.env.NEXT_PUBLIC_FOUNDED_YEAR || '2010',
      title: 'Founded',
      description: `${process.env.NEXT_PUBLIC_SITE_NAME || 'BRIDGE DRIVING SCHOOL'} was established with a mission to provide safe, professional driving education.`,
    },
    {
      year: '2015',
      title: 'Expansion',
      description: 'Expanded our fleet and instructor team to serve more students across the region.',
    },
    {
      year: '2018',
      title: 'Digital Innovation',
      description: 'Launched online booking system and digital learning resources for enhanced student experience.',
    },
    {
      year: '2020',
      title: 'Safety Protocols',
      description: 'Implemented enhanced safety protocols and contactless learning options during the pandemic.',
    },
    {
      year: '2024',
      title: 'Modern Platform',
      description: 'Launched our new comprehensive online platform for seamless booking and learning management.',
    },
  ],

  // FAQ Data
  faqs: [
    {
      question: 'How long does it take to learn to drive?',
      answer: 'The time varies by individual, but most students need 20-40 hours of professional instruction plus practice time. Our instructors will assess your progress and provide personalized recommendations.',
    },
    {
      question: 'What should I bring to my first lesson?',
      answer: 'Bring a valid learner\'s permit, comfortable closed-toe shoes, and any glasses or contacts you need for driving. We provide everything else, including the vehicle and safety equipment.',
    },
    {
      question: 'Can I choose my instructor?',
      answer: 'Yes! While we\'ll initially match you with an available instructor, you can request a specific instructor for future lessons based on your preferences and their availability.',
    },
    {
      question: 'What if I need to cancel or reschedule?',
      answer: 'We understand that schedules change. You can cancel or reschedule lessons up to 24 hours in advance without penalty through our online portal or by calling us.',
    },
  ],

  // Contact Form Subjects
  contactSubjects: [
    'General Inquiry',
    'Booking Questions',
    'Course Information',
    'Pricing',
    'Instructor Request',
    'Technical Support',
    'Feedback',
    'Other',
  ],

  // Instructor Policies
  instructorPolicies: {
    title: 'Instructor Standards & Policies',
    description: 'We maintain the highest standards for our instructors to ensure your safety and optimal learning experience.',
    categories: [
      {
        title: 'Instructor Qualifications',
        requirements: [
          'State-certified driving instructors with current licenses',
          'Minimum 5 years of professional driving experience',
          'Completed advanced instructor training programs',
          'Regular continuing education and skill updates',
          'Clean driving record with no major violations'
        ]
      },
      {
        title: 'Safety Standards',
        requirements: [
          'Comprehensive background checks for all instructors',
          'Regular vehicle safety inspections and maintenance',
          'Emergency response training and first aid certification',
          'Strict adherence to traffic laws and safety protocols',
          'Dual-control vehicles for maximum safety during lessons'
        ]
      },
      {
        title: 'Professional Conduct',
        requirements: [
          'Respectful and patient teaching approach',
          'Professional appearance and punctuality',
          'Clear communication and constructive feedback',
          'Confidentiality of student information',
          'Zero tolerance for inappropriate behavior'
        ]
      },
      {
        title: 'Lesson Policies',
        requirements: [
          'Punctual arrival and full lesson duration guarantee',
          'Customized instruction based on individual needs',
          'Progress tracking and regular assessment',
          'Flexible scheduling with advance notice for changes',
          'Make-up lessons available for instructor cancellations'
        ]
      }
    ],
    additionalInfo: {
      instructorAssignment: 'We carefully match students with instructors based on learning style, experience level, and specific needs. If you have a preference or special requirements, please let us know during booking.',
      cancellationPolicy: 'If an instructor needs to cancel a lesson due to illness or emergency, we will provide at least 2 hours notice and offer a full refund or reschedule at no additional cost.',
      feedbackPolicy: 'We welcome feedback about your instructor and lessons. If you have any concerns about your instruction, please contact our office immediately so we can address the issue promptly.',
      continuousImprovement: 'Our instructors participate in regular training updates and peer reviews to ensure they stay current with best practices and teaching methods.'
    },
    studentResponsibilities: [
      'Arrive on time for scheduled lessons with required documents',
      'Follow instructor guidance and safety protocols at all times',
      'Communicate any concerns or learning difficulties openly',
      'Maintain respectful behavior towards instructors and other road users',
      'Provide 24-hour notice for lesson cancellations when possible'
    ]
  }
};

export default contentConfig;
