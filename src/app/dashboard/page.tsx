'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Modal, ConfirmationModal } from '@/components/ui/Modal';
import { InputField, SelectField, TextareaField } from '@/components/forms/FormField';
import { useApi, useCrud } from '@/hooks/useApi';
import {
  CalendarIcon,
  AcademicCapIcon,
  CreditCardIcon,
  UserIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { Booking, Payment, StudentStats, CreateBookingData, UpdateBookingData } from '@/types/database';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'payments' | 'profile'>('overview');

  // API hooks
  const statsApi = useApi<StudentStats>();
  const bookingsApi = useCrud<Booking>('/api/bookings');
  const paymentsApi = useCrud<Payment>('/api/payments');

  // Modal states
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [bookingToDelete, setBookingToDelete] = useState<string | null>(null);

  // Form states
  const [bookingForm, setBookingForm] = useState<Partial<CreateBookingData>>({
    type: 'lesson',
    status: 'scheduled',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Load data on component mount
  useEffect(() => {
    if (session?.user?.id) {
      loadDashboardData();
    }
  }, [session]);

  const loadDashboardData = async () => {
    await Promise.all([
      statsApi.get('/api/dashboard/stats'),
      bookingsApi.fetchAll(),
      paymentsApi.fetchAll(),
    ]);
  };

  // Form handlers
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    // Validate form
    const errors: Record<string, string> = {};
    if (!bookingForm.title) errors.title = 'Title is required';
    if (!bookingForm.scheduledDate) errors.scheduledDate = 'Date is required';
    if (!bookingForm.startTime) errors.startTime = 'Start time is required';
    if (!bookingForm.endTime) errors.endTime = 'End time is required';
    if (!bookingForm.price) errors.price = 'Price is required';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      if (selectedBooking) {
        // Update existing booking
        await bookingsApi.update(selectedBooking.id, bookingForm as UpdateBookingData);
      } else {
        // Create new booking
        await bookingsApi.create(bookingForm as CreateBookingData);
      }

      setShowBookingModal(false);
      resetBookingForm();
      await loadDashboardData(); // Refresh stats
    } catch (error) {
      console.error('Error saving booking:', error);
    }
  };

  const resetBookingForm = () => {
    setBookingForm({
      type: 'lesson',
      status: 'scheduled',
    });
    setSelectedBooking(null);
    setFormErrors({});
  };

  const handleEditBooking = (booking: Booking) => {
    setSelectedBooking(booking);
    setBookingForm({
      title: booking.title,
      type: booking.type,
      scheduledDate: booking.scheduledDate.toISOString().split('T')[0],
      startTime: booking.startTime,
      endTime: booking.endTime,
      price: booking.price,
      notes: booking.notes,
      status: booking.status,
    });
    setShowBookingModal(true);
  };

  const handleDeleteBooking = async () => {
    if (bookingToDelete) {
      await bookingsApi.delete(bookingToDelete);
      setBookingToDelete(null);
      setShowDeleteConfirm(false);
      await loadDashboardData(); // Refresh stats
    }
  };

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/auth/signin');
    }
  }, [session, status, router]);

  // Table columns
  const bookingColumns: Column<Booking>[] = [
    {
      key: 'title',
      label: 'Title',
      sortable: true,
    },
    {
      key: 'type',
      label: 'Type',
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'lesson' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
        }`}>
          {value}
        </span>
      ),
    },
    {
      key: 'scheduledDate',
      label: 'Date',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'startTime',
      label: 'Time',
      render: (value, row) => `${value} - ${row.endTime}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'scheduled' ? 'bg-blue-100 text-blue-800' :
          value === 'completed' ? 'bg-green-100 text-green-800' :
          value === 'cancelled' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {value}
        </span>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      render: (value) => `$${value}`,
    },
  ];

  const paymentColumns: Column<Payment>[] = [
    {
      key: 'description',
      label: 'Description',
      sortable: true,
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (value) => `$${value}`,
    },
    {
      key: 'paymentMethod',
      label: 'Method',
      render: (value) => value?.toUpperCase() || 'N/A',
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'completed' ? 'bg-green-100 text-green-800' :
          value === 'pending' ? 'bg-yellow-100 text-yellow-800' :
          value === 'failed' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {value}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
  ];

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const stats = statsApi.data;
  const upcomingBookings = bookingsApi.items.filter(b => b.status === 'scheduled');
  const completedBookings = bookingsApi.items.filter(b => b.status === 'completed');

  const tabs = [
    { id: 'overview', name: 'Overview', icon: UserIcon },
    { id: 'bookings', name: 'My Bookings', icon: CalendarIcon },
    { id: 'payments', name: 'Payment History', icon: CreditCardIcon },
    { id: 'profile', name: 'Profile', icon: UserIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {session.user?.name || 'Student'}!
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Manage your driving lessons, exams, and account settings.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-8" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center`}
              >
                <tab.icon className="h-5 w-5 mr-2" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <CalendarIcon className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Upcoming Bookings</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.upcomingBookings || upcomingBookings.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <CheckCircleIcon className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Completed Lessons</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.completedLessons || completedBookings.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <CreditCardIcon className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Spent</p>
                    <p className="text-2xl font-bold text-gray-900">${stats?.totalSpent || 0}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Upcoming Bookings */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Upcoming Bookings</h3>
                <Button
                  size="sm"
                  onClick={() => {
                    resetBookingForm();
                    setShowBookingModal(true);
                  }}
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  New Booking
                </Button>
              </div>
              <div className="p-6">
                {upcomingBookings.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingBookings.slice(0, 3).map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          {booking.type === 'lesson' ? (
                            <CalendarIcon className="h-6 w-6 text-blue-600 mr-3" />
                          ) : (
                            <AcademicCapIcon className="h-6 w-6 text-green-600 mr-3" />
                          )}
                          <div>
                            <p className="font-medium text-gray-900">{booking.title}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(booking.scheduledDate).toLocaleDateString()} • {booking.startTime} - {booking.endTime}
                            </p>
                            {booking.instructorId && (
                              <p className="text-sm text-gray-500">Instructor ID: {booking.instructorId}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="text-right mr-4">
                            <p className="font-medium text-gray-900">${booking.price}</p>
                            <p className="text-sm text-gray-500 capitalize">{booking.type}</p>
                          </div>
                          <button
                            onClick={() => handleEditBooking(booking)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              setBookingToDelete(booking.id);
                              setShowDeleteConfirm(true);
                            }}
                            className="text-red-600 hover:text-red-800"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {upcomingBookings.length > 3 && (
                      <div className="text-center pt-4">
                        <Button
                          variant="outline"
                          onClick={() => setActiveTab('bookings')}
                        >
                          View All Bookings
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No upcoming bookings</p>
                    <div className="mt-4 space-x-4">
                      <Button onClick={() => {
                        resetBookingForm();
                        setShowBookingModal(true);
                      }}>
                        Book a Lesson
                      </Button>
                      <Link href="/exams">
                        <Button variant="outline">Schedule an Exam</Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link href="/booking">
                <Button className="w-full h-16 flex flex-col items-center justify-center">
                  <CalendarIcon className="h-6 w-6 mb-1" />
                  Book Lesson
                </Button>
              </Link>
              
              <Link href="/exams">
                <Button variant="outline" className="w-full h-16 flex flex-col items-center justify-center">
                  <AcademicCapIcon className="h-6 w-6 mb-1" />
                  Schedule Exam
                </Button>
              </Link>
              
              <Link href="/courses">
                <Button variant="outline" className="w-full h-16 flex flex-col items-center justify-center">
                  <UserIcon className="h-6 w-6 mb-1" />
                  View Courses
                </Button>
              </Link>
              
              <Link href="/contact">
                <Button variant="outline" className="w-full h-16 flex flex-col items-center justify-center">
                  <ExclamationTriangleIcon className="h-6 w-6 mb-1" />
                  Get Help
                </Button>
              </Link>
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">My Bookings</h2>
              <Button
                onClick={() => {
                  resetBookingForm();
                  setShowBookingModal(true);
                }}
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                New Booking
              </Button>
            </div>

            <DataTable
              data={bookingsApi.items}
              columns={bookingColumns}
              loading={bookingsApi.loading}
              getRowId={(booking) => booking.id}
              onEdit={handleEditBooking}
              onDelete={(booking) => {
                setBookingToDelete(booking.id);
                setShowDeleteConfirm(true);
              }}
              emptyMessage="No bookings found. Create your first booking to get started!"
            />
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Payment History</h2>
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-600">
                  Total Spent: <span className="font-semibold">${stats?.totalSpent || 0}</span>
                </div>
              </div>
            </div>

            <DataTable
              data={paymentsApi.items}
              columns={paymentColumns}
              loading={paymentsApi.loading}
              getRowId={(payment) => payment.id}
              emptyMessage="No payment history found."
              searchable={true}
              searchPlaceholder="Search payments..."
            />
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Profile Information</h2>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <p className="mt-1 text-sm text-gray-900">{session.user?.name || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <p className="mt-1 text-sm text-gray-900">{session.user?.email || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Role</label>
                    <p className="mt-1 text-sm text-gray-900 capitalize">{session.user?.role || 'Student'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Member Since</label>
                    <p className="mt-1 text-sm text-gray-900">January 2024</p>
                  </div>
                </div>

                {stats && (
                  <div className="border-t border-gray-200 pt-6">
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Learning Progress</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">{stats.totalLessons}</p>
                        <p className="text-sm text-gray-600">Total Lessons</p>
                      </div>
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <p className="text-2xl font-bold text-green-600">{stats.examsPassed}</p>
                        <p className="text-sm text-gray-600">Exams Passed</p>
                      </div>
                      <div className="text-center p-4 bg-yellow-50 rounded-lg">
                        <p className="text-2xl font-bold text-yellow-600">{stats.averageRating.toFixed(1)}</p>
                        <p className="text-sm text-gray-600">Average Rating</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <Button variant="outline">Edit Profile</Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <Modal
        isOpen={showBookingModal}
        onClose={() => {
          setShowBookingModal(false);
          resetBookingForm();
        }}
        title={selectedBooking ? 'Edit Booking' : 'Create New Booking'}
        size="lg"
      >
        <form onSubmit={handleBookingSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField
              label="Title"
              name="title"
              value={bookingForm.title || ''}
              onChange={(e) => setBookingForm(prev => ({ ...prev, title: e.target.value }))}
              error={formErrors.title}
              required
            />

            <SelectField
              label="Type"
              name="type"
              value={bookingForm.type || 'lesson'}
              onChange={(e) => setBookingForm(prev => ({ ...prev, type: e.target.value as 'lesson' | 'exam' }))}
              options={[
                { value: 'lesson', label: 'Lesson' },
                { value: 'exam', label: 'Exam' },
              ]}
              required
            />

            <InputField
              label="Date"
              name="scheduledDate"
              type="date"
              value={bookingForm.scheduledDate || ''}
              onChange={(e) => setBookingForm(prev => ({ ...prev, scheduledDate: e.target.value }))}
              error={formErrors.scheduledDate}
              required
            />

            <InputField
              label="Price"
              name="price"
              type="number"
              value={bookingForm.price || ''}
              onChange={(e) => setBookingForm(prev => ({ ...prev, price: Number(e.target.value) }))}
              error={formErrors.price}
              required
            />

            <InputField
              label="Start Time"
              name="startTime"
              type="time"
              value={bookingForm.startTime || ''}
              onChange={(e) => setBookingForm(prev => ({ ...prev, startTime: e.target.value }))}
              error={formErrors.startTime}
              required
            />

            <InputField
              label="End Time"
              name="endTime"
              type="time"
              value={bookingForm.endTime || ''}
              onChange={(e) => setBookingForm(prev => ({ ...prev, endTime: e.target.value }))}
              error={formErrors.endTime}
              required
            />
          </div>

          <TextareaField
            label="Notes"
            name="notes"
            value={bookingForm.notes || ''}
            onChange={(e) => setBookingForm(prev => ({ ...prev, notes: e.target.value }))}
            rows={3}
            helpText="Any additional information or special requests"
          />

          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowBookingModal(false);
                resetBookingForm();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={bookingsApi.loading}
            >
              {selectedBooking ? 'Update Booking' : 'Create Booking'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setBookingToDelete(null);
        }}
        onConfirm={handleDeleteBooking}
        title="Delete Booking"
        message="Are you sure you want to delete this booking? This action cannot be undone."
        confirmText="Delete"
        type="danger"
        loading={bookingsApi.loading}
      />
    </div>
  );
}
