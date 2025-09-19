'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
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
  ChartBarIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import { Booking, InstructorStats, CreateBookingData, UpdateBookingData, User } from '@/types/database';

export default function InstructorDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'schedule' | 'students' | 'earnings' | 'availability'>('overview');
  
  // API hooks
  const statsApi = useApi<InstructorStats>();
  const bookingsApi = useCrud<Booking>('/api/bookings');
  const studentsApi = useCrud<User>('/api/users');
  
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

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/auth/signin');
      return;
    }
    if (session.user.role !== 'instructor') {
      router.push('/dashboard');
      return;
    }
  }, [session, status, router]);

  // Load data on component mount
  useEffect(() => {
    if (session?.user?.id && session.user.role === 'instructor') {
      loadDashboardData();
    }
  }, [session]);

  const loadDashboardData = async () => {
    await Promise.all([
      statsApi.get('/api/dashboard/stats'),
      bookingsApi.fetchAll(),
      studentsApi.get('/api/users?role=student'),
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
    if (!bookingForm.studentId) errors.studentId = 'Student is required';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      // Set instructor ID to current user
      const bookingData = {
        ...bookingForm,
        instructorId: session?.user?.id,
      };

      if (selectedBooking) {
        await bookingsApi.update(selectedBooking.id, bookingData as UpdateBookingData);
      } else {
        await bookingsApi.create(bookingData as CreateBookingData);
      }
      
      setShowBookingModal(false);
      resetBookingForm();
      await loadDashboardData();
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
      studentId: booking.studentId,
    });
    setShowBookingModal(true);
  };

  const handleDeleteBooking = async () => {
    if (bookingToDelete) {
      await bookingsApi.delete(bookingToDelete);
      setBookingToDelete(null);
      setShowDeleteConfirm(false);
      await loadDashboardData();
    }
  };

  const handleStatusUpdate = async (bookingId: string, newStatus: string) => {
    await bookingsApi.update(bookingId, { status: newStatus as any });
    await loadDashboardData();
  };

  // Table columns
  const bookingColumns: Column<Booking>[] = [
    {
      key: 'title',
      label: 'Title',
      sortable: true,
    },
    {
      key: 'studentId',
      label: 'Student',
      render: (value) => {
        const student = studentsApi.items.find(s => s.id === value);
        return student?.name || `Student ${value}`;
      },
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
      render: (value, row) => (
        <select
          value={value}
          onChange={(e) => handleStatusUpdate(row.id, e.target.value)}
          className={`text-xs font-medium rounded-full px-2.5 py-0.5 border-0 ${
            value === 'scheduled' ? 'bg-blue-100 text-blue-800' :
            value === 'confirmed' ? 'bg-green-100 text-green-800' :
            value === 'completed' ? 'bg-gray-100 text-gray-800' :
            value === 'cancelled' ? 'bg-red-100 text-red-800' :
            'bg-yellow-100 text-yellow-800'
          }`}
        >
          <option value="scheduled">Scheduled</option>
          <option value="confirmed">Confirmed</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="no-show">No Show</option>
        </select>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      render: (value) => `$${value}`,
    },
  ];

  const studentColumns: Column<User>[] = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (value) => value || 'N/A',
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {value}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Joined',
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

  if (!session || session.user.role !== 'instructor') {
    return null;
  }

  const stats = statsApi.data;
  const upcomingLessons = bookingsApi.items.filter(b => b.status === 'scheduled' || b.status === 'confirmed');
  const todayLessons = bookingsApi.items.filter(b => {
    const today = new Date().toDateString();
    return new Date(b.scheduledDate).toDateString() === today;
  });

  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'schedule', name: 'Schedule', icon: CalendarIcon },
    { id: 'students', name: 'Students', icon: UserIcon },
    { id: 'earnings', name: 'Earnings', icon: CreditCardIcon },
    { id: 'availability', name: 'Availability', icon: ClockIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Instructor Dashboard
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Welcome back, {session.user?.name}! Manage your lessons and students.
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <UserIcon className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Students</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.totalStudents || 0}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <CalendarIcon className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Upcoming Lessons</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.upcomingLessons || upcomingLessons.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <CreditCardIcon className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                    <p className="text-2xl font-bold text-gray-900">${stats?.totalEarnings || 0}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <CheckCircleIcon className="h-8 w-8 text-yellow-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Completion Rate</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.completionRate?.toFixed(1) || 0}%</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Today's Schedule */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Today's Schedule</h3>
                <Button
                  size="sm"
                  onClick={() => {
                    resetBookingForm();
                    setShowBookingModal(true);
                  }}
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  New Lesson
                </Button>
              </div>
              <div className="p-6">
                {todayLessons.length > 0 ? (
                  <div className="space-y-4">
                    {todayLessons.map((lesson) => (
                      <div key={lesson.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <CalendarIcon className="h-6 w-6 text-blue-600 mr-3" />
                          <div>
                            <p className="font-medium text-gray-900">{lesson.title}</p>
                            <p className="text-sm text-gray-600">
                              {lesson.startTime} - {lesson.endTime}
                            </p>
                            <p className="text-sm text-gray-500">
                              Student: {studentsApi.items.find(s => s.id === lesson.studentId)?.name || 'Unknown'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            lesson.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                            lesson.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                            lesson.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {lesson.status}
                          </span>
                          <button
                            onClick={() => handleEditBooking(lesson)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No lessons scheduled for today</p>
                    <Button
                      className="mt-4"
                      onClick={() => {
                        resetBookingForm();
                        setShowBookingModal(true);
                      }}
                    >
                      Schedule a Lesson
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">My Schedule</h2>
              <Button
                onClick={() => {
                  resetBookingForm();
                  setShowBookingModal(true);
                }}
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                New Lesson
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
              emptyMessage="No lessons scheduled. Create your first lesson to get started!"
              searchable={true}
              searchPlaceholder="Search lessons..."
            />
          </div>
        )}

        {activeTab === 'students' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">My Students</h2>
              <div className="text-sm text-gray-600">
                Total Students: <span className="font-semibold">{stats?.totalStudents || 0}</span>
              </div>
            </div>

            <DataTable
              data={studentsApi.items}
              columns={studentColumns}
              loading={studentsApi.loading}
              getRowId={(student) => student.id}
              onView={(student) => {
                // Navigate to student detail view
                console.log('View student:', student);
              }}
              emptyMessage="No students assigned yet."
              searchable={true}
              searchPlaceholder="Search students..."
            />
          </div>
        )}

        {activeTab === 'earnings' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Earnings Overview</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <CreditCardIcon className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                    <p className="text-2xl font-bold text-gray-900">${stats?.totalEarnings || 0}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <CalendarIcon className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">This Month</p>
                    <p className="text-2xl font-bold text-gray-900">$1,250</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <ChartBarIcon className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Average per Lesson</p>
                    <p className="text-2xl font-bold text-gray-900">$65</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Earnings</h3>
              <div className="space-y-4">
                {bookingsApi.items
                  .filter(b => b.status === 'completed')
                  .slice(0, 10)
                  .map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{booking.title}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(booking.scheduledDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600">+${booking.price}</p>
                        <p className="text-xs text-gray-500">Completed</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'availability' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Availability Settings</h2>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Schedule</h3>
              <p className="text-gray-600 mb-6">Set your available hours for each day of the week.</p>

              <div className="space-y-4">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, index) => (
                  <div key={day} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <input
                        type="checkbox"
                        id={day}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        defaultChecked={index < 5} // Monday to Friday checked by default
                      />
                      <label htmlFor={day} className="font-medium text-gray-900 w-20">
                        {day}
                      </label>
                    </div>
                    <div className="flex items-center space-x-4">
                      <input
                        type="time"
                        defaultValue="09:00"
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                      />
                      <span className="text-gray-500">to</span>
                      <input
                        type="time"
                        defaultValue="17:00"
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <Button>Save Availability</Button>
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
        title={selectedBooking ? 'Edit Lesson' : 'Schedule New Lesson'}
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
              label="Student"
              name="studentId"
              value={bookingForm.studentId || ''}
              onChange={(e) => setBookingForm(prev => ({ ...prev, studentId: e.target.value }))}
              options={[
                { value: '', label: 'Select a student' },
                ...studentsApi.items.map(student => ({
                  value: student.id,
                  label: student.name,
                }))
              ]}
              error={formErrors.studentId}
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

            <InputField
              label="Price"
              name="price"
              type="number"
              value={bookingForm.price || ''}
              onChange={(e) => setBookingForm(prev => ({ ...prev, price: Number(e.target.value) }))}
              error={formErrors.price}
              required
            />

            <SelectField
              label="Status"
              name="status"
              value={bookingForm.status || 'scheduled'}
              onChange={(e) => setBookingForm(prev => ({ ...prev, status: e.target.value as any }))}
              options={[
                { value: 'scheduled', label: 'Scheduled' },
                { value: 'confirmed', label: 'Confirmed' },
                { value: 'completed', label: 'Completed' },
                { value: 'cancelled', label: 'Cancelled' },
              ]}
            />
          </div>

          <TextareaField
            label="Notes"
            name="notes"
            value={bookingForm.notes || ''}
            onChange={(e) => setBookingForm(prev => ({ ...prev, notes: e.target.value }))}
            rows={3}
            helpText="Any additional information about the lesson"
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
              {selectedBooking ? 'Update Lesson' : 'Schedule Lesson'}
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
        title="Delete Lesson"
        message="Are you sure you want to delete this lesson? This action cannot be undone."
        confirmText="Delete"
        type="danger"
        loading={bookingsApi.loading}
      />
    </div>
  );
}
