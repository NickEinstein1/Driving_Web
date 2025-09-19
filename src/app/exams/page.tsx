'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import dynamic from 'next/dynamic';

const Calendar = dynamic(() => import('@/components/calendar/Calendar'), {
  loading: () => (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  ),
  ssr: false,
});
import { CalendarEvent } from '@/types/calendar';
import { 
  DocumentTextIcon, 
  ClockIcon, 
  CheckCircleIcon, 
  ArrowDownTrayIcon,
  BookOpenIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';

const examTypes = [
  {
    id: 'theory',
    name: 'Theory Test',
    description: 'Written examination covering traffic laws, road signs, and safe driving practices.',
    duration: '45 minutes',
    price: 35,
    requirements: ['Valid learner\'s permit', 'Photo ID', 'Study materials review'],
    icon: DocumentTextIcon,
  },
  {
    id: 'practical',
    name: 'Practical Road Test',
    description: 'On-road driving test with a certified examiner to assess your driving skills.',
    duration: '30 minutes',
    price: 75,
    requirements: ['Valid learner\'s permit', 'Insured vehicle', 'Completed driving lessons'],
    icon: AcademicCapIcon,
  },
];

const studyResources = [
  {
    title: 'Driver\'s Handbook 2024',
    description: 'Complete guide to traffic laws and regulations',
    type: 'PDF',
    size: '2.3 MB',
    downloadUrl: '#',
  },
  {
    title: 'Road Signs Reference',
    description: 'Comprehensive guide to all traffic signs and their meanings',
    type: 'PDF',
    size: '1.8 MB',
    downloadUrl: '#',
  },
  {
    title: 'Practice Test Questions',
    description: '100 sample questions similar to the actual theory test',
    type: 'PDF',
    size: '950 KB',
    downloadUrl: '#',
  },
  {
    title: 'Parallel Parking Guide',
    description: 'Step-by-step instructions for perfect parallel parking',
    type: 'Video',
    size: '15 min',
    downloadUrl: '#',
  },
];

const examTips = [
  {
    category: 'Theory Test Tips',
    tips: [
      'Study the driver\'s handbook thoroughly',
      'Take practice tests multiple times',
      'Focus on road signs and traffic laws',
      'Get plenty of rest the night before',
      'Arrive 15 minutes early',
    ],
  },
  {
    category: 'Practical Test Tips',
    tips: [
      'Practice with the same vehicle you\'ll use for the test',
      'Review parking maneuvers (parallel, perpendicular, angle)',
      'Practice defensive driving techniques',
      'Know your vehicle\'s controls and safety features',
      'Stay calm and follow examiner\'s instructions',
    ],
  },
];

export default function ExamsPage() {
  const [selectedExamType, setSelectedExamType] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);

  const handleExamSelect = (examId: string) => {
    setSelectedExamType(examId);
    setShowCalendar(true);
  };

  const handleEventSelect = (event: CalendarEvent) => {
    if (event.status === 'available') {
      // Redirect to exam booking form
      window.location.href = `/exams/book?eventId=${event.id}&examType=${selectedExamType}`;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Driving Examinations</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Schedule your theory or practical driving test with our certified examiners. 
            We offer flexible scheduling and comprehensive preparation resources.
          </p>
        </div>

        {!showCalendar ? (
          <>
            {/* Exam Types */}
            <div className="mb-16">
              <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Choose Your Exam Type</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {examTypes.map((exam) => (
                  <div key={exam.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                    <div className="flex items-center mb-6">
                      <exam.icon className="h-8 w-8 text-blue-600 mr-3" />
                      <h3 className="text-2xl font-semibold text-gray-900">{exam.name}</h3>
                    </div>
                    
                    <p className="text-gray-600 mb-6">{exam.description}</p>
                    
                    <div className="space-y-4 mb-6">
                      <div className="flex items-center text-sm text-gray-600">
                        <ClockIcon className="h-4 w-4 mr-2" />
                        Duration: {exam.duration}
                      </div>
                      <div className="text-lg font-semibold text-gray-900">
                        ${exam.price}
                      </div>
                    </div>
                    
                    <div className="mb-6">
                      <h4 className="font-medium text-gray-900 mb-3">Requirements:</h4>
                      <ul className="space-y-2">
                        {exam.requirements.map((req, index) => (
                          <li key={index} className="flex items-center text-sm text-gray-600">
                            <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <Button
                      onClick={() => handleExamSelect(exam.id)}
                      className="w-full"
                    >
                      Schedule {exam.name}
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Study Resources */}
            <div className="mb-16">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Study Resources</h2>
                <p className="text-gray-600">
                  Download our comprehensive study materials to prepare for your exam
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {studyResources.map((resource, index) => (
                  <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center mb-4">
                      {resource.type === 'PDF' ? (
                        <DocumentTextIcon className="h-8 w-8 text-red-500" />
                      ) : (
                        <BookOpenIcon className="h-8 w-8 text-blue-500" />
                      )}
                      <div className="ml-3">
                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          {resource.type}
                        </span>
                        <p className="text-sm text-gray-600">{resource.size}</p>
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-gray-900 mb-2">{resource.title}</h3>
                    <p className="text-sm text-gray-600 mb-4">{resource.description}</p>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full flex items-center justify-center"
                      onClick={() => {
                        // In a real app, this would trigger a download
                        alert('Download would start here');
                      }}
                    >
                      <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Exam Tips */}
            <div className="mb-16">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Exam Preparation Tips</h2>
                <p className="text-gray-600">
                  Expert advice to help you succeed on your driving exam
                </p>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {examTips.map((section, index) => (
                  <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">{section.category}</h3>
                    <ul className="space-y-3">
                      {section.tips.map((tip, tipIndex) => (
                        <li key={tipIndex} className="flex items-start">
                          <CheckCircleIcon className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-600">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQ Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Frequently Asked Questions</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">What should I bring to my exam?</h3>
                  <p className="text-gray-600">
                    Bring a valid learner's permit, photo ID, and any required documents. For practical tests, 
                    ensure your vehicle is properly insured and in good working condition.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">How long are exam results valid?</h3>
                  <p className="text-gray-600">
                    Theory test results are valid for 2 years. Practical test results are processed immediately, 
                    and you'll receive your license on the same day if you pass.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Can I reschedule my exam?</h3>
                  <p className="text-gray-600">
                    Yes, you can reschedule your exam up to 48 hours before the scheduled time without penalty. 
                    Contact us or use your online dashboard to make changes.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">What happens if I fail?</h3>
                  <p className="text-gray-600">
                    Don't worry! You can retake the exam after a 7-day waiting period. We'll provide feedback 
                    on areas to improve and additional study resources.
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Calendar View */
          <div>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Schedule Your {examTypes.find(e => e.id === selectedExamType)?.name}
                </h2>
                <p className="text-gray-600">Select an available time slot for your exam</p>
              </div>
              <Button
                variant="outline"
                onClick={() => setShowCalendar(false)}
              >
                Back to Exam Types
              </Button>
            </div>
            
            <Calendar
              onEventSelect={handleEventSelect}
              height={600}
              selectable={true}
            />
          </div>
        )}
      </div>
    </div>
  );
}
