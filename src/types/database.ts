// Database schema types for the driving school application

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  address?: string;
  dateOfBirth?: Date;
  licenseNumber?: string;
  role: 'student' | 'instructor' | 'admin';
  status: 'active' | 'inactive' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
  profileImage?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export interface Instructor extends User {
  role: 'instructor';
  specializations: string[];
  experience: number; // years
  rating: number;
  totalLessons: number;
  availability: {
    dayOfWeek: number; // 0-6 (Sunday-Saturday)
    startTime: string; // HH:MM format
    endTime: string; // HH:MM format
  }[];
  hourlyRate: number;
  vehicleInfo?: {
    make: string;
    model: string;
    year: number;
    licensePlate: string;
  };
  certifications: string[];
  bio?: string;
}

export interface Course {
  id: string;
  name: string;
  description: string;
  type: 'beginner' | 'intermediate' | 'advanced' | 'defensive' | 'commercial' | 'refresher';
  duration: number; // in hours
  price: number;
  requirements: string[];
  objectives: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  maxStudents?: number;
  ageRequirement?: {
    min: number;
    max?: number;
  };
}

export interface Booking {
  id: string;
  studentId: string;
  instructorId?: string;
  courseId?: string;
  type: 'lesson' | 'exam' | 'course';
  title: string;
  description?: string;
  scheduledDate: Date;
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  price: number;
  location?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  cancellationReason?: string;
  rescheduleHistory?: {
    originalDate: Date;
    newDate: Date;
    reason: string;
    timestamp: Date;
  }[];
}

export interface Payment {
  id: string;
  userId: string;
  bookingId?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';
  paymentMethod: 'card' | 'cash' | 'bank_transfer' | 'paypal';
  transactionId?: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  refundAmount?: number;
  refundReason?: string;
  metadata?: Record<string, any>;
}

export interface Exam {
  id: string;
  studentId: string;
  examType: 'theory' | 'practical' | 'road_test';
  scheduledDate: Date;
  startTime: string;
  endTime: string;
  location: string;
  status: 'scheduled' | 'in-progress' | 'passed' | 'failed' | 'cancelled';
  score?: number;
  maxScore?: number;
  examinerNotes?: string;
  createdAt: Date;
  updatedAt: Date;
  attempts: number;
  prerequisites?: string[];
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  vin: string;
  color: string;
  transmission: 'manual' | 'automatic';
  fuelType: 'gasoline' | 'diesel' | 'electric' | 'hybrid';
  status: 'active' | 'maintenance' | 'retired';
  assignedInstructorId?: string;
  insuranceExpiry: Date;
  registrationExpiry: Date;
  lastMaintenanceDate?: Date;
  mileage: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface LessonProgress {
  id: string;
  studentId: string;
  instructorId: string;
  bookingId: string;
  skillsAssessed: {
    skill: string;
    rating: number; // 1-5
    notes?: string;
  }[];
  overallRating: number;
  instructorNotes: string;
  studentFeedback?: string;
  areasForImprovement: string[];
  nextLessonFocus?: string[];
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'booking_confirmed' | 'booking_cancelled' | 'payment_due' | 'lesson_reminder' | 'exam_scheduled' | 'system_update';
  title: string;
  message: string;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high';
  actionUrl?: string;
  createdAt: Date;
  expiresAt?: Date;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Query parameters for API endpoints
export interface QueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  filter?: Record<string, any>;
}

// CRUD operation types
export type CreateUserData = Omit<User, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateUserData = Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt'>>;

export type CreateBookingData = Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateBookingData = Partial<Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>>;

export type CreatePaymentData = Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdatePaymentData = Partial<Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>>;

export type CreateExamData = Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateExamData = Partial<Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>>;

export type CreateCourseData = Omit<Course, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateCourseData = Partial<Omit<Course, 'id' | 'createdAt' | 'updatedAt'>>;

export type CreateVehicleData = Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateVehicleData = Partial<Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>>;

// Dashboard statistics types
export interface StudentStats {
  totalLessons: number;
  completedLessons: number;
  upcomingBookings: number;
  totalSpent: number;
  averageRating: number;
  examsPassed: number;
  examsFailed: number;
}

export interface InstructorStats {
  totalStudents: number;
  totalLessons: number;
  upcomingLessons: number;
  totalEarnings: number;
  averageRating: number;
  completionRate: number;
  activeBookings: number;
}

export interface AdminStats {
  totalUsers: number;
  totalInstructors: number;
  totalStudents: number;
  totalBookings: number;
  totalRevenue: number;
  activeBookings: number;
  completedLessons: number;
  pendingPayments: number;
}
