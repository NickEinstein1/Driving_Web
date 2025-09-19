import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import siteConfig from '@/config/site';
import contentConfig from '@/config/content';
import { 
  ClockIcon, 
  CurrencyDollarIcon, 
  CheckCircleIcon,
  StarIcon,
  AcademicCapIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

export const metadata: Metadata = {
  title: `Driving Courses - ${siteConfig.name}`,
  description: `Explore our comprehensive driving courses including beginner lessons, advanced training, defensive driving, and specialized programs. Professional instruction with flexible scheduling.`,
  keywords: 'driving courses, driving lessons, beginner driving, advanced driving, defensive driving, driving school programs',
};

const courses = [
  {
    id: 'beginner',
    name: 'Beginner Driving Course',
    description: 'Perfect for first-time drivers. Learn the fundamentals of safe driving with our patient, experienced instructors.',
    duration: '60 minutes',
    price: 65,
    features: [
      'Basic vehicle controls and safety',
      'Traffic rules and road signs',
      'Parking fundamentals',
      'City and residential driving',
      'Pre-test preparation',
    ],
    popular: true,
    icon: AcademicCapIcon,
    color: 'blue',
  },
  {
    id: 'advanced',
    name: 'Advanced Driving Skills',
    description: 'Enhance your driving abilities with advanced techniques for experienced drivers.',
    duration: '75 minutes',
    price: 85,
    features: [
      'Highway and freeway driving',
      'Advanced parking maneuvers',
      'Night and weather driving',
      'Emergency response techniques',
      'Confidence building exercises',
    ],
    popular: false,
    icon: StarIcon,
    color: 'green',
  },
  {
    id: 'defensive',
    name: 'Defensive Driving',
    description: 'Learn to anticipate and avoid potential hazards with our comprehensive defensive driving program.',
    duration: '90 minutes',
    price: 95,
    features: [
      'Hazard recognition and response',
      'Safe following distances',
      'Intersection safety',
      'Weather condition adaptation',
      'Accident prevention strategies',
    ],
    popular: false,
    icon: ShieldCheckIcon,
    color: 'purple',
  },
  {
    id: 'refresher',
    name: 'Refresher Course',
    description: 'Get back behind the wheel with confidence. Ideal for drivers returning after a break.',
    duration: '45 minutes',
    price: 55,
    features: [
      'Confidence restoration',
      'Updated traffic laws',
      'Modern vehicle features',
      'Parking practice',
      'Road test preparation',
    ],
    popular: false,
    icon: ClockIcon,
    color: 'orange',
  },
];

const packages = [
  {
    name: 'Starter Package',
    description: 'Perfect for beginners',
    lessons: 5,
    originalPrice: 325,
    discountedPrice: 275,
    savings: 50,
    features: [
      '5 beginner driving lessons',
      'Theory test preparation',
      'Progress tracking',
      'Flexible scheduling',
    ],
  },
  {
    name: 'Complete Package',
    description: 'Most popular choice',
    lessons: 10,
    originalPrice: 650,
    discountedPrice: 550,
    savings: 100,
    features: [
      '10 driving lessons (any type)',
      'Theory and practical test prep',
      'Mock driving test',
      'Priority booking',
      'Progress reports',
    ],
    popular: true,
  },
  {
    name: 'Intensive Package',
    description: 'Fast-track to success',
    lessons: 15,
    originalPrice: 975,
    discountedPrice: 800,
    savings: 175,
    features: [
      '15 driving lessons',
      'Accelerated learning program',
      'Theory and practical tests',
      'Guaranteed test booking',
      'Personal instructor assignment',
    ],
  },
];

const faqs = contentConfig.faqs;

export default function CoursesPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative bg-blue-600 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Driving Courses
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Choose from our comprehensive range of driving courses designed to meet 
              every skill level and learning need. Professional instruction, flexible scheduling.
            </p>
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Courses</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              From beginner basics to advanced techniques, we have the right course for your needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {courses.map((course) => (
              <div key={course.id} className="relative bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                {course.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="flex items-center mb-6">
                  <course.icon className={`h-8 w-8 text-${course.color}-600 mr-3`} />
                  <h3 className="text-2xl font-semibold text-gray-900">{course.name}</h3>
                </div>
                
                <p className="text-gray-600 mb-6">{course.description}</p>
                
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center text-gray-600">
                    <ClockIcon className="h-5 w-5 mr-2" />
                    <span>{course.duration}</span>
                  </div>
                  <div className="flex items-center">
                    <CurrencyDollarIcon className="h-5 w-5 text-gray-600 mr-1" />
                    <span className="text-2xl font-bold text-gray-900">{course.price}</span>
                    <span className="text-gray-600 ml-1">per lesson</span>
                  </div>
                </div>
                
                <div className="mb-8">
                  <h4 className="font-semibold text-gray-900 mb-3">What you'll learn:</h4>
                  <ul className="space-y-2">
                    {course.features.map((feature, index) => (
                      <li key={index} className="flex items-center text-gray-600">
                        <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <Link href="/booking">
                  <Button className="w-full">
                    Book This Course
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Packages Section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Course Packages</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Save money with our lesson packages. The more lessons you book, the more you save!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {packages.map((pkg, index) => (
              <div key={index} className={`relative bg-white rounded-lg shadow-sm border-2 p-8 ${
                pkg.popular ? 'border-blue-500' : 'border-gray-200'
              }`}>
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-semibold text-gray-900 mb-2">{pkg.name}</h3>
                  <p className="text-gray-600 mb-4">{pkg.description}</p>
                  <div className="flex items-center justify-center mb-2">
                    <span className="text-3xl font-bold text-gray-900">${pkg.discountedPrice}</span>
                    <span className="text-lg text-gray-500 line-through ml-2">${pkg.originalPrice}</span>
                  </div>
                  <p className="text-green-600 font-medium">Save ${pkg.savings}!</p>
                </div>
                
                <ul className="space-y-3 mb-8">
                  {pkg.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-gray-600">
                      <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <Link href="/booking">
                  <Button 
                    className={`w-full ${pkg.popular ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                    variant={pkg.popular ? 'default' : 'outline'}
                  >
                    Choose Package
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-lg text-gray-600">
              Get answers to common questions about our driving courses.
            </p>
          </div>

          <div className="space-y-8">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{faq.question}</h3>
                <p className="text-gray-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Book your first lesson today and take the first step towards becoming a confident, safe driver.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/booking">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                Book Your Lesson
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600">
                Ask Questions
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
