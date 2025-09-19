import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { HomeIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-blue-600 mb-4">404</h1>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Page Not Found
          </h2>
          <p className="text-gray-600 mb-8">
            Sorry, we couldn't find the page you're looking for. 
            The page might have been moved, deleted, or you entered the wrong URL.
          </p>
        </div>
        
        <div className="space-y-4">
          <Link href="/">
            <Button className="w-full flex items-center justify-center">
              <HomeIcon className="h-5 w-5 mr-2" />
              Go to Homepage
            </Button>
          </Link>
          
          <Link href="/courses">
            <Button variant="outline" className="w-full flex items-center justify-center">
              <MagnifyingGlassIcon className="h-5 w-5 mr-2" />
              Browse Courses
            </Button>
          </Link>
        </div>
        
        <div className="mt-12 pt-8 border-t border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Popular Pages
          </h3>
          <div className="space-y-2 text-sm">
            <Link href="/booking" className="block text-blue-600 hover:text-blue-500">
              Book a Driving Lesson
            </Link>
            <Link href="/exams" className="block text-blue-600 hover:text-blue-500">
              Schedule an Exam
            </Link>
            <Link href="/about" className="block text-blue-600 hover:text-blue-500">
              About Us
            </Link>
            <Link href="/contact" className="block text-blue-600 hover:text-blue-500">
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
