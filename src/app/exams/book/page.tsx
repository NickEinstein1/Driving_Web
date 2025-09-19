'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { mockEvents } from '@/data/mockData';
import { CalendarEvent } from '@/types/calendar';
import Link from 'next/link';

const examBookingSchema = z.object({
  examType: z.enum(['theory', 'practical']),
  studentName: z.string().min(2, 'Name must be at least 2 characters'),
  studentEmail: z.string().email('Please enter a valid email address'),
  studentPhone: z.string().min(10, 'Please enter a valid phone number'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  licenseNumber: z.string().min(1, 'License/permit number is required'),
  vehicleInfo: z.string().optional(),
  specialAccommodations: z.string().optional(),
  emergencyContact: z.string().min(2, 'Emergency contact name is required'),
  emergencyPhone: z.string().min(10, 'Emergency contact phone is required'),
  agreeToTerms: z.boolean().refine(val => val === true, 'You must agree to the terms and conditions'),
});

type ExamBookingFormData = z.infer<typeof examBookingSchema>;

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

export default function ExamBookingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  
  const eventId = searchParams.get('eventId');
  const examType = searchParams.get('examType') as 'theory' | 'practical';
  
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<ExamBookingFormData>({
    resolver: zodResolver(examBookingSchema),
    defaultValues: {
      examType,
      studentName: session?.user?.name || '',
      studentEmail: session?.user?.email || '',
    },
  });

  useEffect(() => {
    if (eventId && examType) {
      const event = mockEvents.find(e => e.id === eventId);
      if (event && event.status === 'available') {
        setSelectedEvent(event);
      } else {
        router.push('/exams');
      }
    } else {
      router.push('/exams');
    }
  }, [eventId, examType, router]);

  useEffect(() => {
    if (session?.user) {
      setValue('studentName', session.user.name || '');
      setValue('studentEmail', session.user.email || '');
    }
  }, [session, setValue]);

  const onSubmit = async (data: ExamBookingFormData) => {
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // TODO: Replace with actual API call to create exam booking
      console.log('Exam booking data:', {
        ...data,
        eventId: selectedEvent?.id,
        examDate: selectedEvent?.start,
        examTime: `${selectedEvent?.start.toLocaleTimeString()} - ${selectedEvent?.end.toLocaleTimeString()}`,
      });
      
      // Redirect to payment page
      router.push(`/payment?eventId=${eventId}&examType=${examType}`);
    } catch (error) {
      console.error('Exam booking error:', error);
      // Handle error
    } finally {
      setIsSubmitting(false);
    }
  };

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
        {/* Header */}
        <div className="mb-8">
          <Link href="/exams" className="text-blue-600 hover:text-blue-500 text-sm font-medium">
            ← Back to Exams
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">Book Your {exam.name}</h1>
          <p className="mt-2 text-lg text-gray-600">
            Complete the form below to schedule your driving exam.
          </p>
        </div>

        {/* Exam Summary */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Exam Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600"><strong>Exam Type:</strong> {exam.name}</p>
              <p className="text-sm text-gray-600"><strong>Date:</strong> {selectedEvent.start.toLocaleDateString()}</p>
              <p className="text-sm text-gray-600">
                <strong>Time:</strong> {selectedEvent.start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {selectedEvent.end.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600"><strong>Duration:</strong> {exam.duration}</p>
              <p className="text-sm text-gray-600"><strong>Price:</strong> ${exam.price}</p>
              <p className="text-sm text-gray-600"><strong>Location:</strong> Blessed Driving School</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-4">{exam.description}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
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
                <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  id="dateOfBirth"
                  {...register('dateOfBirth')}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                />
                {errors.dateOfBirth && (
                  <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="licenseNumber" className="block text-sm font-medium text-gray-700">
                  License/Permit Number *
                </label>
                <input
                  type="text"
                  id="licenseNumber"
                  {...register('licenseNumber')}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                />
                {errors.licenseNumber && (
                  <p className="mt-1 text-sm text-red-600">{errors.licenseNumber.message}</p>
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

              <div>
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

              {examType === 'practical' && (
                <div className="md:col-span-2">
                  <label htmlFor="vehicleInfo" className="block text-sm font-medium text-gray-700">
                    Vehicle Information (Make, Model, Year, License Plate)
                  </label>
                  <input
                    type="text"
                    id="vehicleInfo"
                    {...register('vehicleInfo')}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                    placeholder="e.g., 2020 Honda Civic, ABC-1234"
                  />
                </div>
              )}

              <div className="md:col-span-2">
                <label htmlFor="specialAccommodations" className="block text-sm font-medium text-gray-700">
                  Special Accommodations
                </label>
                <textarea
                  id="specialAccommodations"
                  rows={3}
                  {...register('specialAccommodations')}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                  placeholder="Any special needs or accommodations required..."
                />
              </div>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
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
                </Link>. I understand that I must arrive 15 minutes before my scheduled exam time with all required documents.
              </label>
            </div>
            {errors.agreeToTerms && (
              <p className="mt-1 text-sm text-red-600">{errors.agreeToTerms.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-center">
            <Button
              type="submit"
              loading={isSubmitting}
              className="px-8 py-3 text-lg"
            >
              Book Exam - ${exam.price}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
