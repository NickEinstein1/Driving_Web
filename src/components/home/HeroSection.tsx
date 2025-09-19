import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { CheckCircleIcon, StarIcon } from '@heroicons/react/20/solid';

const features = [
  'Certified Professional Instructors',
  'Flexible Scheduling Available',
  'High Pass Rate Success',
  'Modern Training Vehicles',
];

export default function HeroSection() {
  return (
    <div className="relative isolate overflow-hidden bg-white">
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-10 sm:pb-32 lg:flex lg:px-8 lg:py-40">
        <div className="mx-auto max-w-2xl lg:mx-0 lg:max-w-xl lg:flex-shrink-0 lg:pt-8">
          <div className="mt-24 sm:mt-32 lg:mt-16">
            <a href="#" className="inline-flex space-x-6">
              <span className="rounded-full bg-blue-600/10 px-3 py-1 text-sm font-semibold leading-6 text-blue-600 ring-1 ring-inset ring-blue-600/10">
                New Student Special
              </span>
              <span className="inline-flex items-center space-x-2 text-sm font-medium leading-6 text-gray-600">
                <span>Save 20% on your first lesson</span>
                <ChevronRightIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </span>
            </a>
          </div>
          
          <h1 className="mt-10 text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
            Learn to Drive with{' '}
            <span className="text-blue-600">Confidence</span> at BRIDGE DRIVING SCHOOL
          </h1>
          
          <p className="mt-6 text-lg leading-8 text-gray-600">
            Professional driving instruction with experienced, certified instructors. 
            Master the skills you need to drive safely and pass your road test with confidence.
          </p>
          
          <div className="mt-8 space-y-4">
            {features.map((feature) => (
              <div key={feature} className="flex items-center space-x-3">
                <CheckCircleIcon className="h-5 w-5 text-green-500" />
                <span className="text-sm text-gray-600">{feature}</span>
              </div>
            ))}
          </div>
          
          <div className="mt-10 flex items-center gap-x-6">
            <Link href="/booking">
              <Button size="lg" className="px-8 py-4 text-base">
                Book Your Lesson
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline" size="lg" className="px-8 py-4 text-base">
                Contact Us
              </Button>
            </Link>
          </div>
          
          <div className="mt-10 flex items-center space-x-6">
            <div className="flex items-center space-x-1">
              {[...Array(5)].map((_, i) => (
                <StarIcon key={i} className="h-5 w-5 text-yellow-400" />
              ))}
            </div>
            <div className="text-sm text-gray-600">
              <span className="font-semibold">4.9/5</span> from 200+ happy students
            </div>
          </div>
        </div>
        
        <div className="mx-auto mt-16 flex max-w-2xl sm:mt-24 lg:ml-10 lg:mr-0 lg:mt-0 lg:max-w-none lg:flex-none xl:ml-32">
          <div className="max-w-3xl flex-none sm:max-w-5xl lg:max-w-none">
            <div className="-m-2 rounded-xl bg-gray-900/5 p-2 ring-1 ring-inset ring-gray-900/10 lg:-m-4 lg:rounded-2xl lg:p-4">
              <div className="aspect-[16/10] w-full rounded-md bg-gradient-to-br from-blue-50 to-blue-100 shadow-2xl ring-1 ring-gray-900/10 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-24 h-24 mx-auto mb-4 bg-blue-600 rounded-full flex items-center justify-center">
                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Professional Training</h3>
                  <p className="text-sm text-gray-600 max-w-xs">
                    State-of-the-art training vehicles and modern teaching methods for the best learning experience.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChevronRightIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </svg>
  );
}
