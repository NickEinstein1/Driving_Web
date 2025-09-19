'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { mockEvents, mockCourses, mockInstructors } from '@/data/mockData';
import { CalendarEvent, Course, Instructor } from '@/types/calendar';
import Link from 'next/link';

const bookingSchema = z.object({
  courseId: z.string().min(1, 'Please select a course'),
  studentName: z.string().min(2, 'Name must be at least 2 characters'),
  studentEmail: z.string().email('Please enter a valid email address'),
  studentPhone: z.string().min(10, 'Please enter a valid phone number'),
  notes: z.string().optional(),
  specialRequests: z.string().optional(),
  emergencyContact: z.string().min(2, 'Emergency contact name is required'),
  emergencyPhone: z.string().min(10, 'Emergency contact phone is required'),
  agreeToTerms: z.boolean().refine(val => val === true, 'You must agree to the terms and conditions'),
});

type BookingFormData = z.infer<typeof bookingSchema>;

export default function BookingFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const eventId = searchParams.get('eventId');
  
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      studentName: session?.user?.name || '',
      studentEmail: session?.user?.email || '',
    },
  });

  useEffect(() => {
    if (eventId) {
      const event = mockEvents.find(e => e.id === eventId);
      if (event && event.status === 'available') {
        setSelectedEvent(event);
      } else {
        router.push('/booking');
      }
    } else {
      router.push('/booking');
    }
  }, [eventId, router]);

  useEffect(() => {
    if (session?.user) {
      setValue('studentName', session.user.name || '');
      setValue('studentEmail', session.user.email || '');
    }
  }, [session, setValue]);

  const selectedCourseId = watch('courseId');
  const selectedCourse = mockCourses.find(c => c.id === selectedCourseId);

  const onSubmit = async (data: BookingFormData) => {
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // TODO: Replace with actual API call to create booking
      console.log('Booking data:', {
        ...data,
        eventId: selectedEvent?.id,
        instructorId: selectedEvent?.instructorId,
        lessonDate: selectedEvent?.start,
        lessonTime: `${selectedEvent?.start.toLocaleTimeString()} - ${selectedEvent?.end.toLocaleTimeString()}`,
      });
      
      // Redirect to payment page
      router.push(`/payment?eventId=${eventId}&courseId=${data.courseId}`);
    } catch (error) {
      console.error('Booking error:', error);
      // Handle error
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!selectedEvent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const steps = [
    { id: 1, name: 'Course Selection', description: 'Choose your driving course' },
    { id: 2, name: 'Personal Details', description: 'Enter your information' },
    { id: 3, name: 'Review & Confirm', description: 'Review your booking details' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/booking" className="text-blue-600 hover:text-blue-500 text-sm font-medium">
            ← Back to Calendar
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">Complete Your Booking</h1>
          <p className="mt-2 text-lg text-gray-600">
            Fill out the form below to book your driving lesson.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <nav aria-label="Progress">
            <ol className="flex items-center">
              {steps.map((step, stepIdx) => (
                <li key={step.id} className={`${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''} relative`}>
                  <div className="flex items-center">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      step.id <= currentStep 
                        ? 'bg-blue-600 text-white' 
                        : 'border-2 border-gray-300 text-gray-500'
                    }`}>
                      {step.id < currentStep ? (
                        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <span className="text-sm font-medium">{step.id}</span>
                      )}
                    </div>
                    <div className="ml-4 min-w-0">
                      <p className={`text-sm font-medium ${
                        step.id <= currentStep ? 'text-blue-600' : 'text-gray-500'
                      }`}>
                        {step.name}
                      </p>
                      <p className="text-sm text-gray-500">{step.description}</p>
                    </div>
                  </div>
                  {stepIdx !== steps.length - 1 && (
                    <div className="absolute top-4 left-4 -ml-px mt-0.5 h-full w-0.5 bg-gray-300" aria-hidden="true" />
                  )}
                </li>
              ))}
            </ol>
          </nav>
        </div>

        {/* Lesson Summary */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Lesson Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600"><strong>Instructor:</strong> {selectedEvent.instructor.name}</p>
              <p className="text-sm text-gray-600"><strong>Date:</strong> {selectedEvent.start.toLocaleDateString()}</p>
              <p className="text-sm text-gray-600">
                <strong>Time:</strong> {selectedEvent.start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {selectedEvent.end.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600"><strong>Duration:</strong> {Math.round((selectedEvent.end.getTime() - selectedEvent.start.getTime()) / (1000 * 60))} minutes</p>
              <p className="text-sm text-gray-600"><strong>Location:</strong> {selectedEvent.location || 'TBD'}</p>
              {selectedCourse && (
                <p className="text-sm text-gray-600"><strong>Price:</strong> ${selectedCourse.price}</p>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Step 1: Course Selection */}
          {currentStep === 1 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Select Your Course</h3>
              <div className="grid grid-cols-1 gap-4">
                {mockCourses.map((course) => (
                  <label key={course.id} className="relative">
                    <input
                      type="radio"
                      value={course.id}
                      {...register('courseId')}
                      className="sr-only"
                    />
                    <div className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedCourseId === course.id 
                        ? 'border-blue-600 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">{course.name}</h4>
                          <p className="text-sm text-gray-600 mt-1">{course.description}</p>
                          <p className="text-sm text-gray-500 mt-2">
                            Duration: {course.duration} minutes
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-gray-900">${course.price}</p>
                          <p className="text-sm text-gray-500">per lesson</p>
                        </div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
              {errors.courseId && (
                <p className="mt-2 text-sm text-red-600">{errors.courseId.message}</p>
              )}
              
              <div className="mt-6 flex justify-end">
                <Button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  disabled={!selectedCourseId}
                >
                  Continue to Personal Details
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Personal Details */}
          {currentStep === 2 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="studentName" className="block text-sm font-medium text-gray-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="studentName"
                    {...register('studentName')}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                  />
                  {errors.studentName && (
                    <p className="mt-1 text-sm text-red-600">{errors.studentName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="studentEmail" className="block text-sm font-medium text-gray-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="studentEmail"
                    {...register('studentEmail')}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                  />
                  {errors.studentEmail && (
                    <p className="mt-1 text-sm text-red-600">{errors.studentEmail.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="studentPhone" className="block text-sm font-medium text-gray-700">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    id="studentPhone"
                    {...register('studentPhone')}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                  />
                  {errors.studentPhone && (
                    <p className="mt-1 text-sm text-red-600">{errors.studentPhone.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="emergencyContact" className="block text-sm font-medium text-gray-700">
                    Emergency Contact Name *
                  </label>
                  <input
                    type="text"
                    id="emergencyContact"
                    {...register('emergencyContact')}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                  />
                  {errors.emergencyContact && (
                    <p className="mt-1 text-sm text-red-600">{errors.emergencyContact.message}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="emergencyPhone" className="block text-sm font-medium text-gray-700">
                    Emergency Contact Phone *
                  </label>
                  <input
                    type="tel"
                    id="emergencyPhone"
                    {...register('emergencyPhone')}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                  />
                  {errors.emergencyPhone && (
                    <p className="mt-1 text-sm text-red-600">{errors.emergencyPhone.message}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                    Additional Notes
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    {...register('notes')}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                    placeholder="Any specific requirements or questions..."
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="specialRequests" className="block text-sm font-medium text-gray-700">
                    Special Requests
                  </label>
                  <textarea
                    id="specialRequests"
                    rows={2}
                    {...register('specialRequests')}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                    placeholder="Vehicle preferences, accessibility needs, etc."
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(1)}
                >
                  Back to Course Selection
                </Button>
                <Button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                >
                  Review Booking
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Review & Confirm */}
          {currentStep === 3 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Review Your Booking</h3>
              
              <div className="space-y-6">
                {/* Course Details */}
                {selectedCourse && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Course Details</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p><strong>Course:</strong> {selectedCourse.name}</p>
                      <p><strong>Duration:</strong> {selectedCourse.duration} minutes</p>
                      <p><strong>Price:</strong> ${selectedCourse.price}</p>
                    </div>
                  </div>
                )}

                {/* Terms and Conditions */}
                <div>
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="agreeToTerms"
                      {...register('agreeToTerms')}
                      className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="agreeToTerms" className="ml-2 text-sm text-gray-700">
                      I agree to the{' '}
                      <Link href="/terms" className="text-blue-600 hover:text-blue-500">
                        Terms and Conditions
                      </Link>{' '}
                      and{' '}
                      <Link href="/privacy" className="text-blue-600 hover:text-blue-500">
                        Privacy Policy
                      </Link>
                    </label>
                  </div>
                  {errors.agreeToTerms && (
                    <p className="mt-1 text-sm text-red-600">{errors.agreeToTerms.message}</p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(2)}
                >
                  Back to Personal Details
                </Button>
                <Button
                  type="submit"
                  loading={isSubmitting}
                  className="px-8"
                >
                  Proceed to Payment
                </Button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
