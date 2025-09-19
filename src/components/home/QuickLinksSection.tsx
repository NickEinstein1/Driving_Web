import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { 
  CalendarDaysIcon, 
  PhoneIcon, 
  CreditCardIcon, 
  UserCircleIcon 
} from '@heroicons/react/24/outline';

const quickLinks = [
  {
    name: 'Book a Lesson',
    description: 'Schedule your driving lesson with our easy online booking system.',
    icon: CalendarDaysIcon,
    href: '/booking',
    color: 'bg-blue-600 hover:bg-blue-500',
  },
  {
    name: 'Contact Us',
    description: 'Get in touch with our team for questions or support.',
    icon: PhoneIcon,
    href: '/contact',
    color: 'bg-green-600 hover:bg-green-500',
  },
  {
    name: 'Make Payment',
    description: 'Secure online payment for lessons and courses.',
    icon: CreditCardIcon,
    href: '/payment',
    color: 'bg-purple-600 hover:bg-purple-500',
  },
  {
    name: 'Student Portal',
    description: 'Access your dashboard to manage lessons and track progress.',
    icon: UserCircleIcon,
    href: '/dashboard',
    color: 'bg-orange-600 hover:bg-orange-500',
  },
];

export default function QuickLinksSection() {
  return (
    <div className="bg-gray-50 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Quick Actions
          </h2>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            Everything you need to get started or manage your driving education journey.
          </p>
        </div>
        
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {quickLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="group relative overflow-hidden rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex flex-col items-center text-center">
                  <div className={`rounded-full p-4 ${link.color} transition-colors`}>
                    <link.icon className="h-8 w-8 text-white" aria-hidden="true" />
                  </div>
                  
                  <h3 className="mt-6 text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {link.name}
                  </h3>
                  
                  <p className="mt-2 text-sm text-gray-600">
                    {link.description}
                  </p>
                  
                  <div className="mt-6">
                    <span className="inline-flex items-center text-sm font-medium text-blue-600 group-hover:text-blue-500">
                      Get Started
                      <svg className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                </div>
                
                {/* Hover effect background */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
