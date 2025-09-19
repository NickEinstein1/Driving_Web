'use client';

import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, CalendarIcon, ClockIcon, UserIcon, AcademicCapIcon } from '@heroicons/react/24/outline';
import { CalendarEvent } from '@/types/calendar';
import { Button } from '@/components/ui/Button';
import { formatDateTime } from '@/lib/utils';

interface EventModalProps {
  event: CalendarEvent;
  onClose: () => void;
  onBook?: (event: CalendarEvent) => void;
  onCancel?: (event: CalendarEvent) => void;
}

export default function EventModal({ event, onClose, onBook, onCancel }: EventModalProps) {
  const isAvailable = event.status === 'available';
  const isBooked = event.status === 'booked';

  const getStatusColor = (status: CalendarEvent['status']) => {
    switch (status) {
      case 'available':
        return 'text-green-600 bg-green-100';
      case 'booked':
        return 'text-blue-600 bg-blue-100';
      case 'completed':
        return 'text-gray-600 bg-gray-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <Transition appear show={true} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <div className="flex items-center justify-between mb-4">
                  <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900">
                    Lesson Details
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="rounded-md p-2 hover:bg-gray-100 transition-colors"
                  >
                    <XMarkIcon className="h-5 w-5 text-gray-400" />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Status Badge */}
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(event.status)}`}>
                      {event.status}
                    </span>
                    <span className="text-sm text-gray-500 capitalize">
                      {event.type}
                    </span>
                  </div>

                  {/* Date and Time */}
                  <div className="flex items-center space-x-3">
                    <CalendarIcon className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {formatDateTime(event.start)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Duration: {Math.round((event.end.getTime() - event.start.getTime()) / (1000 * 60))} minutes
                      </p>
                    </div>
                  </div>

                  {/* Instructor */}
                  <div className="flex items-center space-x-3">
                    <UserIcon className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {event.instructor.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Rating: {event.instructor.rating}/5 ⭐
                      </p>
                    </div>
                  </div>

                  {/* Course */}
                  {event.course && (
                    <div className="flex items-center space-x-3">
                      <AcademicCapIcon className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {event.course.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          ${event.course.price} • {event.course.duration} minutes
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Student Info (if booked) */}
                  {isBooked && event.studentName && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Student Information</h4>
                      <p className="text-sm text-gray-600">
                        <strong>Name:</strong> {event.studentName}
                      </p>
                      {event.studentEmail && (
                        <p className="text-sm text-gray-600">
                          <strong>Email:</strong> {event.studentEmail}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Location */}
                  {event.location && (
                    <div className="flex items-center space-x-3">
                      <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <p className="text-sm text-gray-600">{event.location}</p>
                    </div>
                  )}

                  {/* Notes */}
                  {event.notes && (
                    <div className="bg-blue-50 rounded-lg p-3">
                      <h4 className="text-sm font-medium text-gray-900 mb-1">Notes</h4>
                      <p className="text-sm text-gray-600">{event.notes}</p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex space-x-3">
                  {isAvailable && (
                    <Button
                      onClick={() => onBook?.(event)}
                      className="flex-1"
                    >
                      Book This Lesson
                    </Button>
                  )}
                  
                  {isBooked && (
                    <Button
                      variant="outline"
                      onClick={() => onCancel?.(event)}
                      className="flex-1"
                    >
                      Cancel Booking
                    </Button>
                  )}
                  
                  <Button
                    variant="outline"
                    onClick={onClose}
                    className={isAvailable || isBooked ? '' : 'flex-1'}
                  >
                    Close
                  </Button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
