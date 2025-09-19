'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Modal, ConfirmationModal } from '@/components/ui/Modal';
import { InputField, SelectField, TextareaField, CheckboxField } from '@/components/forms/FormField';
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
  EyeIcon,
  Cog6ToothIcon,
  UsersIcon,
  BanknotesIcon
} from '@heroicons/react/24/outline';
import { 
  User, 
  Booking, 
  Payment, 
  AdminStats, 
  CreateUserData, 
  UpdateUserData,
  CreateBookingData,
  UpdateBookingData 
} from '@/types/database';

export default function AdminDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'bookings' | 'payments' | 'settings'>('overview');
  
  // API hooks
  const statsApi = useApi<AdminStats>();
  const usersApi = useCrud<User>('/api/users');
  const bookingsApi = useCrud<Booking>('/api/bookings');
  const paymentsApi = useCrud<Payment>('/api/payments');
  
  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [itemToDelete, setItemToDelete] = useState<{ id: string; type: 'user' | 'booking' | 'payment' } | null>(null);
  
  // Form states
  const [userForm, setUserForm] = useState<Partial<CreateUserData>>({
    role: 'student',
    status: 'active',
  });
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
    if (session.user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
  }, [session, status, router]);

  // Load data on component mount
  useEffect(() => {
    if (session?.user?.id && session.user.role === 'admin') {
      loadDashboardData();
    }
  }, [session]);

  const loadDashboardData = async () => {
    await Promise.all([
      statsApi.get('/api/dashboard/stats'),
      usersApi.fetchAll(),
      bookingsApi.fetchAll(),
      paymentsApi.fetchAll(),
    ]);
  };

  // User form handlers
  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    // Validate form
    const errors: Record<string, string> = {};
    if (!userForm.email) errors.email = 'Email is required';
    if (!userForm.name) errors.name = 'Name is required';
    if (!userForm.role) errors.role = 'Role is required';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      if (selectedUser) {
        await usersApi.update(selectedUser.id, userForm as UpdateUserData);
      } else {
        await usersApi.create(userForm as CreateUserData);
      }
      
      setShowUserModal(false);
      resetUserForm();
      await loadDashboardData();
    } catch (error) {
      console.error('Error saving user:', error);
    }
  };

  const resetUserForm = () => {
    setUserForm({
      role: 'student',
      status: 'active',
    });
    setSelectedUser(null);
    setFormErrors({});
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setUserForm({
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      address: user.address,
    });
    setShowUserModal(true);
  };

  // Booking form handlers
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
      if (selectedBooking) {
        await bookingsApi.update(selectedBooking.id, bookingForm as UpdateBookingData);
      } else {
        await bookingsApi.create(bookingForm as CreateBookingData);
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
      instructorId: booking.instructorId,
    });
    setShowBookingModal(true);
  };

  // Delete handlers
  const handleDelete = async () => {
    if (!itemToDelete) return;

    try {
      switch (itemToDelete.type) {
        case 'user':
          await usersApi.delete(itemToDelete.id);
          break;
        case 'booking':
          await bookingsApi.delete(itemToDelete.id);
          break;
        case 'payment':
          await paymentsApi.delete(itemToDelete.id);
          break;
      }
      
      setItemToDelete(null);
      setShowDeleteConfirm(false);
      await loadDashboardData();
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  // Bulk actions
  const handleBulkDelete = async (ids: string[], type: 'user' | 'booking' | 'payment') => {
    try {
      switch (type) {
        case 'user':
          await usersApi.bulkDelete(ids);
          break;
        case 'booking':
          await bookingsApi.bulkDelete(ids);
          break;
        case 'payment':
          await paymentsApi.bulkDelete(ids);
          break;
      }
      await loadDashboardData();
    } catch (error) {
      console.error('Error bulk deleting items:', error);
    }
  };

  // Table columns
  const userColumns: Column<User>[] = [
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
      key: 'role',
      label: 'Role',
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'admin' ? 'bg-purple-100 text-purple-800' :
          value === 'instructor' ? 'bg-blue-100 text-blue-800' :
          'bg-green-100 text-green-800'
        }`}>
          {value}
        </span>
      ),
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
        const student = usersApi.items.find(u => u.id === value);
        return student?.name || `Student ${value}`;
      },
    },
    {
      key: 'instructorId',
      label: 'Instructor',
      render: (value) => {
        if (!value) return 'Unassigned';
        const instructor = usersApi.items.find(u => u.id === value);
        return instructor?.name || `Instructor ${value}`;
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
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'scheduled' ? 'bg-blue-100 text-blue-800' :
          value === 'confirmed' ? 'bg-green-100 text-green-800' :
          value === 'completed' ? 'bg-gray-100 text-gray-800' :
          value === 'cancelled' ? 'bg-red-100 text-red-800' :
          'bg-yellow-100 text-yellow-800'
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
      key: 'userId',
      label: 'User',
      render: (value) => {
        const user = usersApi.items.find(u => u.id === value);
        return user?.name || `User ${value}`;
      },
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

  if (!session || session.user.role !== 'admin') {
    return null;
  }

  const stats = statsApi.data;

  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'users', name: 'Users', icon: UsersIcon },
    { id: 'bookings', name: 'Bookings', icon: CalendarIcon },
    { id: 'payments', name: 'Payments', icon: BanknotesIcon },
    { id: 'settings', name: 'Settings', icon: Cog6ToothIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Manage your driving school operations and monitor performance.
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
                  <UsersIcon className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Users</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.totalUsers || usersApi.items.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <CalendarIcon className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Active Bookings</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.activeBookings || 0}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <BanknotesIcon className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">${stats?.totalRevenue || 0}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <CheckCircleIcon className="h-8 w-8 text-yellow-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Completed Lessons</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.completedLessons || 0}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Users</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {usersApi.items.slice(0, 5).map((user) => (
                      <div key={user.id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <UserIcon className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                          </div>
                        </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                          user.role === 'instructor' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {user.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Bookings</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {bookingsApi.items.slice(0, 5).map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                            <CalendarIcon className="h-4 w-4 text-green-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{booking.title}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(booking.scheduledDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          booking.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                          booking.status === 'completed' ? 'bg-green-100 text-green-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
              <Button
                onClick={() => {
                  resetUserForm();
                  setShowUserModal(true);
                }}
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </div>

            <DataTable
              data={usersApi.items}
              columns={userColumns}
              loading={usersApi.loading}
              getRowId={(user) => user.id}
              onEdit={handleEditUser}
              onDelete={(user) => {
                setItemToDelete({ id: user.id, type: 'user' });
                setShowDeleteConfirm(true);
              }}
              onBulkDelete={(ids) => handleBulkDelete(ids, 'user')}
              emptyMessage="No users found."
              searchable={true}
              searchPlaceholder="Search users..."
              selectable={true}
            />
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Booking Management</h2>
              <Button
                onClick={() => {
                  resetBookingForm();
                  setShowBookingModal(true);
                }}
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Booking
              </Button>
            </div>

            <DataTable
              data={bookingsApi.items}
              columns={bookingColumns}
              loading={bookingsApi.loading}
              getRowId={(booking) => booking.id}
              onEdit={handleEditBooking}
              onDelete={(booking) => {
                setItemToDelete({ id: booking.id, type: 'booking' });
                setShowDeleteConfirm(true);
              }}
              onBulkDelete={(ids) => handleBulkDelete(ids, 'booking')}
              emptyMessage="No bookings found."
              searchable={true}
              searchPlaceholder="Search bookings..."
              selectable={true}
            />
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Payment Management</h2>
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-600">
                  Total Revenue: <span className="font-semibold">${stats?.totalRevenue || 0}</span>
                </div>
              </div>
            </div>

            <DataTable
              data={paymentsApi.items}
              columns={paymentColumns}
              loading={paymentsApi.loading}
              getRowId={(payment) => payment.id}
              onDelete={(payment) => {
                setItemToDelete({ id: payment.id, type: 'payment' });
                setShowDeleteConfirm(true);
              }}
              onBulkDelete={(ids) => handleBulkDelete(ids, 'payment')}
              emptyMessage="No payments found."
              searchable={true}
              searchPlaceholder="Search payments..."
              selectable={true}
            />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">System Settings</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">General Settings</h3>
                <div className="space-y-4">
                  <InputField
                    label="School Name"
                    name="schoolName"
                    defaultValue="BRIDGE DRIVING SCHOOL"
                  />
                  <InputField
                    label="Contact Email"
                    name="contactEmail"
                    type="email"
                    defaultValue="info@bridgedrivingschool.com"
                  />
                  <InputField
                    label="Phone Number"
                    name="phoneNumber"
                    defaultValue="+1 (555) 123-4567"
                  />
                  <TextareaField
                    label="Address"
                    name="address"
                    rows={3}
                    defaultValue="123 Main Street, City, State 12345"
                  />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Settings</h3>
                <div className="space-y-4">
                  <InputField
                    label="Default Lesson Duration (minutes)"
                    name="lessonDuration"
                    type="number"
                    defaultValue="60"
                  />
                  <InputField
                    label="Default Lesson Price"
                    name="lessonPrice"
                    type="number"
                    defaultValue="65"
                  />
                  <InputField
                    label="Booking Window (days ahead)"
                    name="bookingWindow"
                    type="number"
                    defaultValue="30"
                  />
                  <CheckboxField
                    label="Allow Online Payments"
                    name="allowOnlinePayments"
                    defaultChecked={true}
                  />
                  <CheckboxField
                    label="Require Instructor Approval"
                    name="requireApproval"
                    defaultChecked={false}
                  />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Notification Settings</h3>
                <div className="space-y-4">
                  <CheckboxField
                    label="Email Notifications"
                    name="emailNotifications"
                    defaultChecked={true}
                  />
                  <CheckboxField
                    label="SMS Notifications"
                    name="smsNotifications"
                    defaultChecked={false}
                  />
                  <CheckboxField
                    label="Booking Reminders"
                    name="bookingReminders"
                    defaultChecked={true}
                  />
                  <CheckboxField
                    label="Payment Confirmations"
                    name="paymentConfirmations"
                    defaultChecked={true}
                  />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">System Maintenance</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Database Backup</p>
                      <p className="text-sm text-gray-600">Last backup: 2 hours ago</p>
                    </div>
                    <Button size="sm" variant="outline">
                      Backup Now
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Clear Cache</p>
                      <p className="text-sm text-gray-600">Improve system performance</p>
                    </div>
                    <Button size="sm" variant="outline">
                      Clear Cache
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Export Data</p>
                      <p className="text-sm text-gray-600">Download system data</p>
                    </div>
                    <Button size="sm" variant="outline">
                      Export
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button>Save Settings</Button>
            </div>
          </div>
        )}
      </div>

      {/* User Modal */}
      <Modal
        isOpen={showUserModal}
        onClose={() => {
          setShowUserModal(false);
          resetUserForm();
        }}
        title={selectedUser ? 'Edit User' : 'Add New User'}
        size="lg"
      >
        <form onSubmit={handleUserSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField
              label="Name"
              name="name"
              value={userForm.name || ''}
              onChange={(e) => setUserForm(prev => ({ ...prev, name: e.target.value }))}
              error={formErrors.name}
              required
            />

            <InputField
              label="Email"
              name="email"
              type="email"
              value={userForm.email || ''}
              onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
              error={formErrors.email}
              required
            />

            <InputField
              label="Phone"
              name="phone"
              value={userForm.phone || ''}
              onChange={(e) => setUserForm(prev => ({ ...prev, phone: e.target.value }))}
            />

            <SelectField
              label="Role"
              name="role"
              value={userForm.role || 'student'}
              onChange={(e) => setUserForm(prev => ({ ...prev, role: e.target.value as any }))}
              options={[
                { value: 'student', label: 'Student' },
                { value: 'instructor', label: 'Instructor' },
                { value: 'admin', label: 'Admin' },
              ]}
              required
            />

            <SelectField
              label="Status"
              name="status"
              value={userForm.status || 'active'}
              onChange={(e) => setUserForm(prev => ({ ...prev, status: e.target.value as any }))}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
                { value: 'suspended', label: 'Suspended' },
              ]}
            />
          </div>

          <TextareaField
            label="Address"
            name="address"
            value={userForm.address || ''}
            onChange={(e) => setUserForm(prev => ({ ...prev, address: e.target.value }))}
            rows={3}
          />

          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowUserModal(false);
                resetUserForm();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={usersApi.loading}
            >
              {selectedUser ? 'Update User' : 'Create User'}
            </Button>
          </div>
        </form>
      </Modal>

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
              label="Student"
              name="studentId"
              value={bookingForm.studentId || ''}
              onChange={(e) => setBookingForm(prev => ({ ...prev, studentId: e.target.value }))}
              options={[
                { value: '', label: 'Select a student' },
                ...usersApi.items
                  .filter(user => user.role === 'student')
                  .map(student => ({
                    value: student.id,
                    label: student.name,
                  }))
              ]}
              error={formErrors.studentId}
              required
            />

            <SelectField
              label="Instructor"
              name="instructorId"
              value={bookingForm.instructorId || ''}
              onChange={(e) => setBookingForm(prev => ({ ...prev, instructorId: e.target.value }))}
              options={[
                { value: '', label: 'Select an instructor' },
                ...usersApi.items
                  .filter(user => user.role === 'instructor')
                  .map(instructor => ({
                    value: instructor.id,
                    label: instructor.name,
                  }))
              ]}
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
                { value: 'in-progress', label: 'In Progress' },
                { value: 'completed', label: 'Completed' },
                { value: 'cancelled', label: 'Cancelled' },
                { value: 'no-show', label: 'No Show' },
              ]}
            />
          </div>

          <TextareaField
            label="Notes"
            name="notes"
            value={bookingForm.notes || ''}
            onChange={(e) => setBookingForm(prev => ({ ...prev, notes: e.target.value }))}
            rows={3}
            helpText="Any additional information about the booking"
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
          setItemToDelete(null);
        }}
        onConfirm={handleDelete}
        title={`Delete ${itemToDelete?.type || 'Item'}`}
        message={`Are you sure you want to delete this ${itemToDelete?.type || 'item'}? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        loading={usersApi.loading || bookingsApi.loading || paymentsApi.loading}
      />
    </div>
  );
}
