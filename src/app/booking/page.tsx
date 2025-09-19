'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

const Calendar = dynamic(() => import('@/components/calendar/Calendar'), {
  loading: () => (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  ),
  ssr: false,
});
import { CalendarEvent } from '@/types/calendar';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

export default function BookingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showBookingForm, setShowBookingForm] = useState(false);

  const handleEventSelect = (event: CalendarEvent) => {
    if (event.status === 'available') {
      setSelectedEvent(event);
      setShowBookingForm(true);
    }
  };

  const handleBookLesson = (event: CalendarEvent) => {
    if (!session) {
      router.push('/auth/signin?callbackUrl=/booking');
      return;
    }
    
    setSelectedEvent(event);
    setShowBookingForm(true);
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Book a Driving Lesson</h1>
          <p className="mt-2 text-lg text-gray-600">
            Select an available time slot to book your lesson with one of our certified instructors.
          </p>
        </div>

        {!session && (
          <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-blue-900">Sign in to book lessons</h3>
                <p className="mt-1 text-sm text-blue-700">
                  You need to be signed in to book driving lessons. Create an account or sign in to get started.
                </p>
              </div>
              <div className="flex space-x-3">
                <Link href="/auth/signin">
                  <Button variant="outline" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button size="sm">
                    Sign Up
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Instructions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">How to Book</h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                    1
                  </div>
                  <p className="text-sm text-gray-600">
                    Browse available time slots in the calendar
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                    2
                  </div>
                  <p className="text-sm text-gray-600">
                    Click on a green "Available" slot
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                    3
                  </div>
                  <p className="text-sm text-gray-600">
                    Fill out the booking form with your details
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                    4
                  </div>
                  <p className="text-sm text-gray-600">
                    Complete payment to confirm your booking
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Legend</h4>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm">
                    <div className="w-3 h-3 bg-green-500 rounded"></div>
                    <span>Available slots</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <div className="w-3 h-3 bg-blue-500 rounded"></div>
                    <span>Booked lessons</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <div className="w-3 h-3 bg-gray-500 rounded"></div>
                    <span>Completed</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Need Help?</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Contact us if you need assistance with booking.
                </p>
                <Link href="/contact">
                  <Button variant="outline" size="sm" className="w-full">
                    Contact Support
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Calendar */}
          <div className="lg:col-span-3">
            <Calendar
              onEventSelect={handleEventSelect}
              height={700}
              selectable={true}
            />
          </div>
        </div>

        {/* Booking Form Modal */}
        {showBookingForm && selectedEvent && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Book This Lesson</h3>
                <button
                  onClick={() => setShowBookingForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900">Lesson Details</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    <strong>Instructor:</strong> {selectedEvent.instructor.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Date:</strong> {selectedEvent.start.toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Time:</strong> {selectedEvent.start.toLocaleTimeString()} - {selectedEvent.end.toLocaleTimeString()}
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-4">
                    This will redirect you to the full booking form where you can select your course and complete the booking.
                  </p>
                  <div className="space-y-3">
                    <Link href={`/booking/form?eventId=${selectedEvent.id}`}>
                      <Button className="w-full">
                        Continue to Booking Form
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      onClick={() => setShowBookingForm(false)}
                      className="w-full"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
