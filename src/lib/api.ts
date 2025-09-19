// API functions for fetching dynamic data
// In production, these would make real API calls to your backend
import { Instructor, Course } from '@/types/calendar';

// Testimonial type
export interface Testimonial {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
  image?: string;
}

// API functions that would connect to your backend
export async function fetchInstructors(): Promise<Instructor[]> {
  // In production, this would be: const response = await fetch('/api/instructors');
  // For now, return empty array - data should come from your backend/CMS
  return [];
}

export async function fetchCourses(): Promise<Course[]> {
  // In production, this would be: const response = await fetch('/api/courses');
  // For now, return empty array - data should come from your backend/CMS
  return [];
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  // In production, this would be: const response = await fetch('/api/testimonials');
  // For now, return empty array - data should come from your backend/CMS
  return [];
}

// Course packages type
export interface CoursePackage {
  name: string;
  description: string;
  lessons: number;
  originalPrice: number;
  discountedPrice: number;
  savings: number;
  features: string[];
  popular?: boolean;
}

export async function fetchCoursePackages(): Promise<CoursePackage[]> {
  // In production, this would be: const response = await fetch('/api/packages');
  // For now, return empty array - data should come from your backend/CMS
  return [];
}

// Course details type
export interface CourseDetail {
  id: string;
  name: string;
  description: string;
  duration: string;
  price: number;
  features: string[];
  popular?: boolean;
  icon: string;
  color: string;
}

export async function fetchCourseDetails(): Promise<CourseDetail[]> {
  // In production, this would be: const response = await fetch('/api/course-details');
  // For now, return empty array - data should come from your backend/CMS
  return [];
}

// Contact info type
export interface ContactInfo {
  icon: string;
  title: string;
  details: string;
  description: string;
}

export async function fetchContactInfo(): Promise<ContactInfo[]> {
  // In production, this would be: const response = await fetch('/api/contact-info');
  // For now, return empty array - data should come from your backend/CMS
  return [];
}

// Generic API error handler
export function handleApiError(error: unknown): void {
  console.error('API Error:', error);
  // In production, you might want to send this to an error tracking service
}

// Helper function to check if we're in development mode
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development';
}

// Helper function to get fallback data message
export function getFallbackMessage(dataType: string): string {
  return `No ${dataType} data available. Please configure your backend API or content management system.`;
}
