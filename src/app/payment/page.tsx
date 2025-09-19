'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { mockEvents, mockCourses } from '@/data/mockData';
import { CalendarEvent, Course } from '@/types/calendar';
import { PaymentFormData } from '@/types/payment';
import { 
  CreditCardIcon, 
  ShieldCheckIcon, 
  LockClosedIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';

const paymentSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  customerEmail: z.string().email('Please enter a valid email address'),
  billingAddress: z.object({
    line1: z.string().min(1, 'Address is required'),
    line2: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    postal_code: z.string().min(5, 'Valid postal code is required'),
    country: z.string().default('US'),
  }),
  savePaymentMethod: z.boolean().default(false),
});

type PaymentFormDataType = z.infer<typeof paymentSchema>;

const examDetails = {
  theory: { name: 'Theory Test', price: 35 },
  practical: { name: 'Practical Road Test', price: 75 },
};

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  
  const eventId = searchParams.get('eventId');
  const courseId = searchParams.get('courseId');
  const examType = searchParams.get('examType') as 'theory' | 'practical' | null;
  const bookingType = examType ? 'exam' : 'lesson';
  
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'details' | 'processing' | 'success'>('details');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<PaymentFormDataType>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      customerName: session?.user?.name || '',
      customerEmail: session?.user?.email || '',
      billingAddress: {
        country: 'US',
      },
    },
  });

  useEffect(() => {
    if (eventId) {
      const event = mockEvents.find(e => e.id === eventId);
      if (event) {
        setSelectedEvent(event);
      }
    }
    
    if (courseId) {
      const course = mockCourses.find(c => c.id === courseId);
      if (course) {
        setSelectedCourse(course);
      }
    }

    if (session?.user) {
      setValue('customerName', session.user.name || '');
      setValue('customerEmail', session.user.email || '');
    }
  }, [eventId, courseId, session, setValue]);

  const getBookingDetails = () => {
    if (bookingType === 'exam' && examType) {
      return {
        type: 'Exam',
        name: examDetails[examType].name,
        price: examDetails[examType].price,
      };
    } else if (selectedCourse) {
      return {
        type: 'Lesson',
        name: selectedCourse.name,
        price: selectedCourse.price,
      };
    }
    return null;
  };

  const bookingDetails = getBookingDetails();

  const onSubmit = async (data: PaymentFormDataType) => {
    setIsProcessing(true);
    setPaymentStep('processing');
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // TODO: Replace with actual Stripe payment processing
      console.log('Payment data:', {
        ...data,
        amount: bookingDetails?.price,
        bookingType,
        eventId,
        courseId,
        examType,
      });
      
      setPaymentStep('success');
      
      // Redirect to confirmation after a delay
      setTimeout(() => {
        if (bookingType === 'exam') {
          router.push(`/exams/confirmation?eventId=${eventId}&examType=${examType}`);
        } else {
          router.push(`/booking/confirmation?eventId=${eventId}&courseId=${courseId}`);
        }
      }, 2000);
      
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentStep('details');
      // Handle error
    } finally {
      setIsProcessing(false);
    }
  };

  if (!selectedEvent || !bookingDetails) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (paymentStep === 'processing') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Processing Payment</h2>
          <p className="text-gray-600">Please wait while we process your payment securely...</p>
        </div>
      </div>
    );
  }

  if (paymentStep === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
            <CheckCircleIcon className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Payment Successful!</h2>
          <p className="text-gray-600">Redirecting to confirmation page...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Secure Payment</h1>
          <p className="mt-2 text-lg text-gray-600">
            Complete your {bookingDetails.type.toLowerCase()} booking
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">{bookingDetails.type}</span>
                  <span className="font-medium">{bookingDetails.name}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Date</span>
                  <span className="font-medium">{selectedEvent.start.toLocaleDateString()}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Time</span>
                  <span className="font-medium">
                    {selectedEvent.start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {selectedEvent.end.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
                
                {selectedEvent.instructor && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Instructor</span>
                    <span className="font-medium">{selectedEvent.instructor.name}</span>
                  </div>
                )}
                
                <hr className="border-gray-200" />
                
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>${bookingDetails.price}</span>
                </div>
              </div>

              {/* Security Features */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Secure Payment</h4>
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-600">
                    <LockClosedIcon className="h-4 w-4 mr-2 text-green-500" />
                    SSL Encrypted
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <ShieldCheckIcon className="h-4 w-4 mr-2 text-green-500" />
                    PCI Compliant
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <CreditCardIcon className="h-4 w-4 mr-2 text-green-500" />
                    Stripe Powered
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Customer Information */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="customerName" className="block text-sm font-medium text-gray-700">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="customerName"
                      {...register('customerName')}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-sm text-red-600">{errors.customerName.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="customerEmail" className="block text-sm font-medium text-gray-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="customerEmail"
                      {...register('customerEmail')}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                    />
                    {errors.customerEmail && (
                      <p className="mt-1 text-sm text-red-600">{errors.customerEmail.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Billing Address */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Billing Address</h3>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="line1" className="block text-sm font-medium text-gray-700">
                      Address Line 1 *
                    </label>
                    <input
                      type="text"
                      id="line1"
                      {...register('billingAddress.line1')}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                    />
                    {errors.billingAddress?.line1 && (
                      <p className="mt-1 text-sm text-red-600">{errors.billingAddress.line1.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="line2" className="block text-sm font-medium text-gray-700">
                      Address Line 2
                    </label>
                    <input
                      type="text"
                      id="line2"
                      {...register('billingAddress.line2')}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                        City *
                      </label>
                      <input
                        type="text"
                        id="city"
                        {...register('billingAddress.city')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                      />
                      {errors.billingAddress?.city && (
                        <p className="mt-1 text-sm text-red-600">{errors.billingAddress.city.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="state" className="block text-sm font-medium text-gray-700">
                        State *
                      </label>
                      <input
                        type="text"
                        id="state"
                        {...register('billingAddress.state')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                      />
                      {errors.billingAddress?.state && (
                        <p className="mt-1 text-sm text-red-600">{errors.billingAddress.state.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="postal_code" className="block text-sm font-medium text-gray-700">
                        ZIP Code *
                      </label>
                      <input
                        type="text"
                        id="postal_code"
                        {...register('billingAddress.postal_code')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                      />
                      {errors.billingAddress?.postal_code && (
                        <p className="mt-1 text-sm text-red-600">{errors.billingAddress.postal_code.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h3>
                
                {/* Mock Credit Card Form */}
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <CreditCardIcon className="h-5 w-5 text-blue-600 mr-2" />
                      <span className="text-sm font-medium text-blue-900">Demo Mode</span>
                    </div>
                    <p className="text-sm text-blue-700 mt-1">
                      This is a demo payment form. In production, this would be replaced with Stripe Elements for secure card processing.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Card Number
                      </label>
                      <input
                        type="text"
                        placeholder="4242 4242 4242 4242"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                        disabled
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                        disabled
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        CVC
                      </label>
                      <input
                        type="text"
                        placeholder="123"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                        disabled
                      />
                    </div>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="savePaymentMethod"
                      {...register('savePaymentMethod')}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="savePaymentMethod" className="ml-2 text-sm text-gray-700">
                      Save payment method for future bookings
                    </label>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-center">
                <Button
                  type="submit"
                  loading={isProcessing}
                  className="px-8 py-3 text-lg"
                  size="lg"
                >
                  Pay ${bookingDetails.price}
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Your payment information is secure and encrypted. We never store your card details.
          </p>
        </div>
      </div>
    </div>
  );
}
