'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { mockEvents } from '@/data/mockData';
import { CalendarEvent } from '@/types/calendar';
import { 
  CheckCircleIcon, 
  CalendarIcon, 
  ClockIcon, 
  DocumentTextIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const examDetails = {
  theory: {
    name: 'Theory Test',
    price: 35,
    duration: '45 minutes',
    description: 'Written examination covering traffic laws, road signs, and safe driving practices.',
  },
  practical: {
    name: 'Practical Road Test',
    price: 75,
    duration: '30 minutes',
    description: 'On-road driving test with a certified examiner to assess your driving skills.',
  },
};

export default function ExamConfirmationPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const eventId = searchParams.get('eventId');
  const examType = searchParams.get('examType') as 'theory' | 'practical';
  
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [bookingId] = useState(() => `EX-${Date.now()}`);

  useEffect(() => {
    if (eventId && examType) {
      const event = mockEvents.find(e => e.id === eventId);
      if (event) {
        setSelectedEvent(event);
      } else {
        router.push('/exams');
      }
    } else {
      router.push('/exams');
    }
  }, [eventId, examType, router]);

  if (!selectedEvent || !examType) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const exam = examDetails[examType];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
            <CheckCircleIcon className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Exam Booked Successfully!</h1>
          <p className="mt-2 text-lg text-gray-600">
            Your {exam.name.toLowerCase()} has been scheduled.
          </p>
        </div>

        {/* Booking Details Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-8">
          <div className="bg-blue-600 px-6 py-4">
            <h2 className="text-xl font-semibold text-white">Exam Details</h2>
            <p className="text-blue-100">Booking ID: {bookingId}</p>
          </div>
          
          <div className="px-6 py-6 space-y-6">
            {/* Exam Information */}
            <div className="flex items-start space-x-4">
              <DocumentTextIcon className="h-6 w-6 text-blue-600 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900">{exam.name}</h3>
                <p className="text-gray-600">{exam.description}</p>
                <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                  <span>Duration: {exam.duration}</span>
                  <span>Fee: ${exam.price}</span>
                </div>
              </div>
            </div>

            {/* Date and Time */}
            <div className="flex items-start space-x-4">
              <CalendarIcon className="h-6 w-6 text-blue-600 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900">Exam Schedule</h3>
                <p className="text-gray-600">
                  {selectedEvent.start.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
                <p className="text-gray-600">
                  {selectedEvent.start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {selectedEvent.end.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Location: Blessed Driving School
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Important Instructions */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
          <div className="flex items-start">
            <ExclamationTriangleIcon className="h-6 w-6 text-yellow-600 mt-1 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-yellow-800 mb-3">Important Instructions</h3>
              <div className="space-y-2 text-sm text-yellow-700">
                <p><strong>Arrival Time:</strong> Please arrive 15 minutes before your scheduled exam time</p>
                <p><strong>Required Documents:</strong></p>
                <ul className="ml-4 space-y-1">
                  <li>• Valid learner's permit or driver's license</li>
                  <li>• Government-issued photo ID</li>
                  {examType === 'practical' && (
                    <>
                      <li>• Vehicle registration and insurance documents</li>
                      <li>• Ensure your vehicle is in good working condition</li>
                    </>
                  )}
                </ul>
                <p><strong>What to Expect:</strong></p>
                <ul className="ml-4 space-y-1">
                  {examType === 'theory' ? (
                    <>
                      <li>• Computer-based multiple choice questions</li>
                      <li>• Questions about traffic laws, road signs, and safety</li>
                      <li>• Passing score: 80% or higher</li>
                    </>
                  ) : (
                    <>
                      <li>• Pre-trip vehicle inspection</li>
                      <li>• On-road driving assessment</li>
                      <li>• Parking maneuvers (parallel, perpendicular, backing)</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">What's Next?</h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                1
              </div>
              <div>
                <p className="font-medium text-gray-900">Confirmation Email</p>
                <p className="text-sm text-gray-600">
                  You'll receive a confirmation email with exam details and preparation tips.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <div>
                <p className="font-medium text-gray-900">Study and Prepare</p>
                <p className="text-sm text-gray-600">
                  Review our study materials and practice tests to ensure you're ready.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
              <div>
                <p className="font-medium text-gray-900">Take Your Exam</p>
                <p className="text-sm text-gray-600">
                  Arrive early with all required documents and stay calm during the exam.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Study Resources */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">Prepare for Your Exam</h3>
          <p className="text-blue-700 mb-4">
            Make sure you're ready with our comprehensive study materials and practice resources.
          </p>
          <Link href="/exams#study-resources">
            <Button variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-100">
              Access Study Materials
            </Button>
          </Link>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/dashboard">
            <Button className="w-full sm:w-auto px-8">
              View Dashboard
            </Button>
          </Link>
          
          <Link href="/exams">
            <Button variant="outline" className="w-full sm:w-auto px-8">
              Book Another Exam
            </Button>
          </Link>
          
          <Link href="/contact">
            <Button variant="outline" className="w-full sm:w-auto px-8">
              Contact Support
            </Button>
          </Link>
        </div>

        {/* Contact Information */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600">
            Questions about your exam? Contact us at{' '}
            <a href="tel:+15551234567" className="text-blue-600 hover:text-blue-500">
              (555) 123-4567
            </a>{' '}
            or{' '}
            <a href="mailto:exams@blesseddriving.com" className="text-blue-600 hover:text-blue-500">
              exams@blesseddriving.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
