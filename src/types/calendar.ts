export interface Instructor {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialties: string[];
  rating: number;
  avatar?: string;
}

export interface Course {
  id: string;
  name: string;
  description: string;
  duration: number; // in minutes
  price: number;
  category: 'beginner' | 'advanced' | 'defensive' | 'commercial' | 'refresher' | 'road-test';
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  instructorId: string;
  instructor: Instructor;
  courseId?: string;
  course?: Course;
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  status: 'available' | 'booked' | 'completed' | 'cancelled';
  type: 'lesson' | 'exam' | 'consultation';
  notes?: string;
  location?: string;
  price?: number;
}

export interface BookingFormData {
  courseId: string;
  instructorId: string;
  eventId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  notes?: string;
  specialRequests?: string;
}

export interface CalendarFilters {
  instructorId?: string;
  courseType?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  status?: CalendarEvent['status'];
  type?: CalendarEvent['type'];
}

export interface TimeSlot {
  start: Date;
  end: Date;
  available: boolean;
  instructorId: string;
  eventId?: string;
}
