// Data service for managing all data operations
// This service can be easily extended to work with any backend or CMS

import { 
  fetchInstructors, 
  fetchCourses, 
  fetchTestimonials, 
  fetchCoursePackages,
  fetchCourseDetails,
  type Testimonial,
  type CoursePackage,
  type CourseDetail
} from '@/lib/api';
import { Instructor, Course, CalendarEvent } from '@/types/calendar';
import { generateMockEvents } from '@/data/mockData';

export class DataService {
  private static instance: DataService;
  private cache: Map<string, { data: unknown; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  private constructor() {}

  public static getInstance(): DataService {
    if (!DataService.instance) {
      DataService.instance = new DataService();
    }
    return DataService.instance;
  }

  private isCacheValid(key: string): boolean {
    const cached = this.cache.get(key);
    if (!cached) return false;
    return Date.now() - cached.timestamp < this.CACHE_DURATION;
  }

  private setCache(key: string, data: unknown): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private getCache(key: string): unknown {
    const cached = this.cache.get(key);
    return cached ? cached.data : null;
  }

  // Instructors
  public async getInstructors(): Promise<Instructor[]> {
    const cacheKey = 'instructors';
    
    if (this.isCacheValid(cacheKey)) {
      return this.getCache(cacheKey);
    }

    try {
      const instructors = await fetchInstructors();
      this.setCache(cacheKey, instructors);
      return instructors;
    } catch (error) {
      console.error('Failed to fetch instructors:', error);
      return [];
    }
  }

  // Courses
  public async getCourses(): Promise<Course[]> {
    const cacheKey = 'courses';
    
    if (this.isCacheValid(cacheKey)) {
      return this.getCache(cacheKey);
    }

    try {
      const courses = await fetchCourses();
      this.setCache(cacheKey, courses);
      return courses;
    } catch (error) {
      console.error('Failed to fetch courses:', error);
      return [];
    }
  }

  // Testimonials
  public async getTestimonials(): Promise<Testimonial[]> {
    const cacheKey = 'testimonials';
    
    if (this.isCacheValid(cacheKey)) {
      return this.getCache(cacheKey);
    }

    try {
      const testimonials = await fetchTestimonials();
      this.setCache(cacheKey, testimonials);
      return testimonials;
    } catch (error) {
      console.error('Failed to fetch testimonials:', error);
      return [];
    }
  }

  // Course Packages
  public async getCoursePackages(): Promise<CoursePackage[]> {
    const cacheKey = 'coursePackages';
    
    if (this.isCacheValid(cacheKey)) {
      return this.getCache(cacheKey);
    }

    try {
      const packages = await fetchCoursePackages();
      this.setCache(cacheKey, packages);
      return packages;
    } catch (error) {
      console.error('Failed to fetch course packages:', error);
      return [];
    }
  }

  // Course Details
  public async getCourseDetails(): Promise<CourseDetail[]> {
    const cacheKey = 'courseDetails';
    
    if (this.isCacheValid(cacheKey)) {
      return this.getCache(cacheKey);
    }

    try {
      const courseDetails = await fetchCourseDetails();
      this.setCache(cacheKey, courseDetails);
      return courseDetails;
    } catch (error) {
      console.error('Failed to fetch course details:', error);
      return [];
    }
  }

  // Calendar Events
  public async getCalendarEvents(): Promise<CalendarEvent[]> {
    const cacheKey = 'calendarEvents';
    
    if (this.isCacheValid(cacheKey)) {
      return this.getCache(cacheKey);
    }

    try {
      // Get instructors and courses first
      const [instructors, courses] = await Promise.all([
        this.getInstructors(),
        this.getCourses()
      ]);

      // Generate events based on available data
      const events = generateMockEvents(instructors, courses);
      this.setCache(cacheKey, events);
      return events;
    } catch (error) {
      console.error('Failed to generate calendar events:', error);
      return [];
    }
  }

  // Clear cache
  public clearCache(key?: string): void {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
  }

  // Refresh all data
  public async refreshAllData(): Promise<void> {
    this.clearCache();
    await Promise.all([
      this.getInstructors(),
      this.getCourses(),
      this.getTestimonials(),
      this.getCoursePackages(),
      this.getCourseDetails(),
      this.getCalendarEvents()
    ]);
  }
}

// Export singleton instance
export const dataService = DataService.getInstance();
