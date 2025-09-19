import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { 
  AcademicCapIcon, 
  ShieldCheckIcon, 
  ClockIcon, 
  UserGroupIcon,
  DocumentCheckIcon,
  TruckIcon
} from '@heroicons/react/24/outline';

const services = [
  {
    name: 'Beginner Lessons',
    description: 'Complete driving course for new drivers. Learn the fundamentals of safe driving with our patient, experienced instructors.',
    icon: AcademicCapIcon,
    features: ['Basic vehicle controls', 'Traffic rules & signs', 'Parking techniques', 'Highway driving'],
    price: 'Starting at $60/lesson',
    href: '/courses/beginner',
  },
  {
    name: 'Road Test Preparation',
    description: 'Intensive preparation for your driving test. Practice the exact routes and maneuvers used in local DMV tests.',
    icon: DocumentCheckIcon,
    features: ['Test route practice', 'Parallel parking', 'Three-point turns', 'Mock road tests'],
    price: 'Starting at $80/lesson',
    href: '/courses/road-test',
  },
  {
    name: 'Defensive Driving',
    description: 'Advanced safety techniques and hazard awareness. Perfect for experienced drivers looking to improve their skills.',
    icon: ShieldCheckIcon,
    features: ['Hazard recognition', 'Emergency maneuvers', 'Weather driving', 'Accident prevention'],
    price: 'Starting at $70/lesson',
    href: '/courses/defensive',
  },
  {
    name: 'Adult Learning Program',
    description: 'Specialized instruction for adult learners. Comfortable, judgment-free environment for mature students.',
    icon: UserGroupIcon,
    features: ['Flexible scheduling', 'Patient instruction', 'Confidence building', 'Personalized pace'],
    price: 'Starting at $65/lesson',
    href: '/courses/adult',
  },
  {
    name: 'Refresher Courses',
    description: 'Get back behind the wheel with confidence. Perfect for drivers returning after a break from driving.',
    icon: ClockIcon,
    features: ['Skills assessment', 'Updated traffic laws', 'Confidence restoration', 'Modern vehicle features'],
    price: 'Starting at $55/lesson',
    href: '/courses/refresher',
  },
  {
    name: 'Commercial License',
    description: 'CDL training for commercial vehicle operation. Comprehensive preparation for commercial driving careers.',
    icon: TruckIcon,
    features: ['CDL test prep', 'Vehicle inspection', 'Backing maneuvers', 'On-road training'],
    price: 'Contact for pricing',
    href: '/courses/commercial',
  },
];

export default function ServicesSection() {
  return (
    <div className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-base font-semibold leading-7 text-blue-600">Our Services</h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Comprehensive Driving Education
          </p>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            From beginner lessons to advanced defensive driving, we offer courses tailored to every skill level and need.
          </p>
        </div>
        
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
            {services.map((service) => (
              <div key={service.name} className="flex flex-col bg-white rounded-2xl shadow-sm ring-1 ring-gray-200 p-8 hover:shadow-md transition-shadow">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-gray-900">
                  <service.icon className="h-5 w-5 flex-none text-blue-600" aria-hidden="true" />
                  {service.name}
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                  <p className="flex-auto">{service.description}</p>
                  
                  <ul className="mt-6 space-y-2">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex items-center text-sm text-gray-600">
                        <svg className="h-4 w-4 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-gray-900">{service.price}</span>
                      <Link href={service.href}>
                        <Button variant="outline" size="sm">
                          Learn More
                        </Button>
                      </Link>
                    </div>
                  </div>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        
        <div className="mt-16 text-center">
          <Link href="/courses">
            <Button size="lg" className="px-8 py-4">
              View All Courses
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
