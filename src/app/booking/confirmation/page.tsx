'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { mockEvents, mockCourses } from '@/data/mockData';
import { CalendarEvent, Course } from '@/types/calendar';
import { CheckCircleIcon, CalendarIcon, UserIcon, AcademicCapIcon } from '@heroicons/react/24/outline';

export default function BookingConfirmationPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session } = useSession();
  
  const eventId = searchParams.get('eventId');
  const courseId = searchParams.get('courseId');
  
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [bookingId] = useState(() => `BD-${Date.now()}`);

  useEffect(() => {
    if (eventId && courseId) {
      const event = mockEvents.find(e => e.id === eventId);
      const course = mockCourses.find(c => c.id === courseId);
      
      if (event && course) {
        setSelectedEvent(event);
        setSelectedCourse(course);
      } else {
        router.push('/booking');
      }
    } else {
      router.push('/booking');
    }
  }, [eventId, courseId, router]);

  if (!selectedEvent || !selectedCourse) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
            <CheckCircleIcon className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Booking Confirmed!</h1>
          <p className="mt-2 text-lg text-gray-600">
            Your driving lesson has been successfully booked.
          </p>
        </div>

        {/* Booking Details Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-8">
          <div className="bg-blue-600 px-6 py-4">
            <h2 className="text-xl font-semibold text-white">Booking Details</h2>
            <p className="text-blue-100">Booking ID: {bookingId}</p>
          </div>
          
          <div className="px-6 py-6 space-y-6">
            {/* Course Information */}
            <div className="flex items-start space-x-4">
              <AcademicCapIcon className="h-6 w-6 text-blue-600 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900">{selectedCourse.name}</h3>
                <p className="text-gray-600">{selectedCourse.description}</p>
                <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                  <span>Duration: {selectedCourse.duration} minutes</span>
                  <span>Price: ${selectedCourse.price}</span>
                </div>
              </div>
            </div>

            {/* Instructor Information */}
            <div className="flex items-start space-x-4">
              <UserIcon className="h-6 w-6 text-blue-600 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900">Your Instructor</h3>
                <p className="text-gray-600">{selectedEvent.instructor.name}</p>
                <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                  <span>Rating: {selectedEvent.instructor.rating}/5 ⭐</span>
                  <span>Specialties: {selectedEvent.instructor.specialties.join(', ')}</span>
                </div>
              </div>
            </div>

            {/* Date and Time */}
            <div className="flex items-start space-x-4">
              <CalendarIcon className="h-6 w-6 text-blue-600 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900">Lesson Schedule</h3>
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
                  Location: {selectedEvent.location || 'Blessed Driving School'}
                </p>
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
                  You'll receive a confirmation email with all the details and instructions.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <div>
                <p className="font-medium text-gray-900">Prepare for Your Lesson</p>
                <p className="text-sm text-gray-600">
                  Bring a valid ID and any required documents. Arrive 10 minutes early.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
              <div>
                <p className="font-medium text-gray-900">Contact if Needed</p>
                <p className="text-sm text-gray-600">
                  If you need to reschedule or have questions, contact us at least 24 hours in advance.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Important Information */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-yellow-800 mb-3">Important Information</h3>
          <ul className="space-y-2 text-sm text-yellow-700">
            <li>• Please arrive 10 minutes before your scheduled lesson time</li>
            <li>• Bring a valid government-issued photo ID</li>
            <li>• Wear comfortable, closed-toe shoes</li>
            <li>• Cancellations must be made at least 24 hours in advance</li>
            <li>• Late arrivals may result in shortened lesson time</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/dashboard">
            <Button className="w-full sm:w-auto px-8">
              View Dashboard
            </Button>
          </Link>
          
          <Link href="/booking">
            <Button variant="outline" className="w-full sm:w-auto px-8">
              Book Another Lesson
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
            Questions? Contact us at{' '}
            <a href="tel:+15551234567" className="text-blue-600 hover:text-blue-500">
              (555) 123-4567
            </a>{' '}
            or{' '}
            <a href="mailto:info@blesseddriving.com" className="text-blue-600 hover:text-blue-500">
              info@blesseddriving.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
