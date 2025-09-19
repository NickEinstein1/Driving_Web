import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import siteConfig from '@/config/site';
import contentConfig from '@/config/content';
import { 
  AcademicCapIcon,
  ShieldCheckIcon,
  StarIcon,
  ClockIcon,
  CheckCircleIcon,
  UserGroupIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

export const metadata: Metadata = {
  title: `Our Instructors - ${siteConfig.name}`,
  description: `Meet our certified driving instructors at ${siteConfig.name}. Learn about our instructor qualifications, policies, and commitment to safe driving education.`,
  keywords: 'driving instructors, certified instructors, driving school policy, instructor qualifications, professional driving instruction',
};

// Mock instructor data - in production this would come from your API
const instructors = [
  {
    id: '1',
    name: 'Sarah Johnson',
    specializations: ['Beginner Lessons', 'Defensive Driving', 'Highway Training'],
    experience: 8,
    rating: 4.9,
    totalLessons: 1250,
    certifications: ['State Certified Instructor', 'Defensive Driving Specialist', 'Teen Driver Education'],
    bio: 'Sarah has been teaching safe driving for over 8 years and specializes in helping nervous beginners build confidence behind the wheel.',
    image: '/instructors/sarah.jpg'
  },
  {
    id: '2',
    name: 'Michael Chen',
    specializations: ['Advanced Driving', 'Parallel Parking', 'City Driving'],
    experience: 12,
    rating: 4.8,
    totalLessons: 2100,
    certifications: ['Master Driving Instructor', 'Advanced Techniques Certified', 'Commercial Vehicle Training'],
    bio: 'Michael brings over a decade of experience and specializes in advanced driving techniques and urban navigation skills.',
    image: '/instructors/michael.jpg'
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    specializations: ['Teen Drivers', 'Anxiety Management', 'Test Preparation'],
    experience: 6,
    rating: 4.9,
    totalLessons: 980,
    certifications: ['Teen Driver Specialist', 'Anxiety-Friendly Instruction', 'Road Test Preparation'],
    bio: 'Emily specializes in working with teen drivers and students who experience driving anxiety, creating a supportive learning environment.',
    image: '/instructors/emily.jpg'
  }
];

// Map policy categories to icons
const policyIcons = {
  'Instructor Qualifications': AcademicCapIcon,
  'Safety Standards': ShieldCheckIcon,
  'Professional Conduct': UserGroupIcon,
  'Lesson Policies': ClockIcon,
};

const instructorPolicies = contentConfig.instructorPolicies.categories.map(category => ({
  title: category.title,
  icon: policyIcons[category.title as keyof typeof policyIcons] || DocumentTextIcon,
  items: category.requirements
}));

export default function InstructorsPage() {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-50 to-green-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
              Meet Our Expert Instructors
            </h1>
            <p className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto">
              Our certified driving instructors are dedicated professionals committed to helping you become a safe, confident driver. Each instructor brings years of experience and specialized training to ensure you receive the highest quality instruction.
            </p>
          </div>
        </div>
      </div>

      {/* Instructors Grid */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Our Certified Instructors</h2>
            <p className="mt-4 text-lg text-gray-600">
              Get to know the professionals who will guide your driving journey
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {instructors.map((instructor) => (
              <div key={instructor.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="aspect-w-3 aspect-h-2 bg-gray-200">
                  <div className="w-full h-48 bg-gradient-to-br from-blue-100 to-green-100 flex items-center justify-center">
                    <UserGroupIcon className="h-16 w-16 text-gray-400" />
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{instructor.name}</h3>
                    <div className="flex items-center">
                      <StarIcon className="h-5 w-5 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm text-gray-600">{instructor.rating}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 mb-4">{instructor.bio}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <AcademicCapIcon className="h-4 w-4 mr-2" />
                      {instructor.experience} years experience
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <ClockIcon className="h-4 w-4 mr-2" />
                      {instructor.totalLessons}+ lessons taught
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Specializations:</h4>
                    <div className="flex flex-wrap gap-2">
                      {instructor.specializations.map((spec, index) => (
                        <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Certifications:</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {instructor.certifications.slice(0, 2).map((cert, index) => (
                        <li key={index} className="flex items-center">
                          <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                          {cert}
                        </li>
                      ))}
                      {instructor.certifications.length > 2 && (
                        <li className="text-blue-600 text-sm">
                          +{instructor.certifications.length - 2} more certifications
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Instructor Policies Section */}
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">{contentConfig.instructorPolicies.title}</h2>
            <p className="mt-4 text-lg text-gray-600">
              {contentConfig.instructorPolicies.description}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {instructorPolicies.map((policy, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center mb-4">
                  <policy.icon className="h-8 w-8 text-blue-600 mr-3" />
                  <h3 className="text-xl font-bold text-gray-900">{policy.title}</h3>
                </div>
                <ul className="space-y-3">
                  {policy.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="flex items-start">
                      <CheckCircleIcon className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Policy Information */}
      <div className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-blue-50 rounded-lg p-8">
            <div className="flex items-start">
              <InformationCircleIcon className="h-8 w-8 text-blue-600 mr-4 mt-1 flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Important Policy Information</h3>
                <div className="space-y-4 text-gray-700">
                  <p>
                    <strong>Instructor Assignment:</strong> {contentConfig.instructorPolicies.additionalInfo.instructorAssignment}
                  </p>
                  <p>
                    <strong>Lesson Cancellation:</strong> {contentConfig.instructorPolicies.additionalInfo.cancellationPolicy}
                  </p>
                  <p>
                    <strong>Feedback & Concerns:</strong> {contentConfig.instructorPolicies.additionalInfo.feedbackPolicy}
                  </p>
                  <p>
                    <strong>Continuous Improvement:</strong> {contentConfig.instructorPolicies.additionalInfo.continuousImprovement}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 bg-yellow-50 rounded-lg p-6">
            <div className="flex items-start">
              <ExclamationTriangleIcon className="h-6 w-6 text-yellow-600 mr-3 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Student Responsibilities</h4>
                <ul className="text-gray-700 space-y-2">
                  {contentConfig.instructorPolicies.studentResponsibilities.map((responsibility, index) => (
                    <li key={index}>• {responsibility}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-blue-600 py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Start Learning with Our Expert Instructors?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Book your first lesson today and experience professional, patient, and effective driving instruction.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              as={Link}
              href="/booking"
              size="lg"
              className="bg-white text-blue-600 hover:bg-gray-100"
            >
              Book Your First Lesson
            </Button>
            <Button
              as={Link}
              href="/contact"
              variant="outline"
              size="lg"
              className="border-white text-white hover:bg-white hover:text-blue-600"
            >
              Contact Us
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
