import { Instructor, Course, CalendarEvent } from '@/types/calendar';

// These will be replaced by API calls in production
// For now, they serve as fallback data during development
export const mockInstructors: Instructor[] = [];
export const mockCourses: Course[] = [];

// Generate calendar events dynamically based on available instructors and courses
export const generateMockEvents = (instructors: Instructor[], courses: Course[]): CalendarEvent[] => {
  if (!instructors.length || !courses.length) {
    return [];
  }

  const events: CalendarEvent[] = [];
  const today = new Date();

  for (let day = 0; day < 30; day++) {
    const currentDate = new Date(today);
    currentDate.setDate(today.getDate() + day);

    // Skip weekends for most instructors
    if (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
      continue;
    }

    // Generate 3-6 time slots per day per instructor
    instructors.forEach((instructor) => {
      const slotsPerDay = Math.floor(Math.random() * 4) + 3; // 3-6 slots

      for (let slot = 0; slot < slotsPerDay; slot++) {
        const startHour = 9 + slot * 2; // Start at 9 AM, 2-hour intervals
        if (startHour >= 17) break; // Don't go past 5 PM

        const startTime = new Date(currentDate);
        startTime.setHours(startHour, 0, 0, 0);

        const endTime = new Date(startTime);
        endTime.setHours(startHour + 1, 30, 0, 0); // 1.5 hour slots

        // Randomly assign some slots as booked
        const isBooked = Math.random() < 0.3; // 30% chance of being booked
        const course = courses[Math.floor(Math.random() * courses.length)];

        events.push({
          id: `${instructor.id}-${day}-${slot}`,
          title: isBooked
            ? `${course.name} - Student`
            : `Available - ${instructor.name}`,
          start: startTime,
          end: endTime,
          instructorId: instructor.id,
          instructor,
          courseId: isBooked ? course.id : undefined,
          course: isBooked ? course : undefined,
          studentId: isBooked ? 'student-placeholder' : undefined,
          studentName: isBooked ? 'Student Name' : undefined,
          studentEmail: isBooked ? 'student@example.com' : undefined,
          status: isBooked ? 'booked' : 'available',
          type: 'lesson',
          location: process.env.NEXT_PUBLIC_SCHOOL_LOCATION || 'Driving School Location',
          price: course.price,
        });
      }
    });
  }

  return events;
};

// This will be empty by default - events should be generated with real data
export const mockEvents: CalendarEvent[] = [];
