'use client';

import { useState, useMemo, useEffect } from 'react';
import { Calendar as BigCalendar, momentLocalizer, View, Views } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { CalendarEvent, CalendarFilters } from '@/types/calendar';
import { dataService } from '@/services/dataService';
// import CalendarFilters as FilterComponent from './CalendarFilters';
import EventModal from './EventModal';

const localizer = momentLocalizer(moment);

interface CalendarProps {
  onEventSelect?: (event: CalendarEvent) => void;
  onSlotSelect?: (slotInfo: { start: Date; end: Date }) => void;
  height?: number;
  selectable?: boolean;
}

export default function Calendar({
  onEventSelect,
  onSlotSelect,
  height = 600,
  selectable = true
}: CalendarProps) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters] = useState<CalendarFilters>({});
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [view, setView] = useState<View>(Views.WEEK);
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const calendarEvents = await dataService.getCalendarEvents();
        setEvents(calendarEvents);
      } catch (error) {
        console.error('Failed to load calendar events:', error);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, []);

  // Filter events based on current filters
  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      if (filters.instructorId && event.instructorId !== filters.instructorId) {
        return false;
      }
      
      if (filters.status && event.status !== filters.status) {
        return false;
      }
      
      if (filters.type && event.type !== filters.type) {
        return false;
      }
      
      if (filters.courseType && event.course?.category !== filters.courseType) {
        return false;
      }
      
      if (filters.dateRange) {
        const eventDate = new Date(event.start);
        if (eventDate < filters.dateRange.start || eventDate > filters.dateRange.end) {
          return false;
        }
      }
      
      return true;
    });
  }, [events, filters]);

  // Custom event style getter
  const eventStyleGetter = (event: CalendarEvent) => {
    let backgroundColor = '#3174ad';
    let borderColor = '#3174ad';
    
    switch (event.status) {
      case 'available':
        backgroundColor = '#28a745';
        borderColor = '#28a745';
        break;
      case 'booked':
        backgroundColor = '#007bff';
        borderColor = '#007bff';
        break;
      case 'completed':
        backgroundColor = '#6c757d';
        borderColor = '#6c757d';
        break;
      case 'cancelled':
        backgroundColor = '#dc3545';
        borderColor = '#dc3545';
        break;
    }
    
    return {
      style: {
        backgroundColor,
        borderColor,
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        fontSize: '12px',
      }
    };
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
    onEventSelect?.(event);
  };

  const handleSelectSlot = (slotInfo: { start: Date; end: Date }) => {
    onSlotSelect?.(slotInfo);
  };

  const handleNavigate = (newDate: Date) => {
    setDate(newDate);
  };

  const handleViewChange = (newView: View) => {
    setView(newView);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-300 rounded w-48 mb-4"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Lesson Schedule
          </h3>
          <div className="text-center py-12">
            <p className="text-gray-500">
              No calendar events available. Please configure your instructors and courses.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* TODO: Add FilterComponent back when created */}
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Lesson Schedule
          </h3>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span>Available</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-3 h-3 bg-blue-500 rounded"></div>
              <span>Booked</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-3 h-3 bg-gray-500 rounded"></div>
              <span>Completed</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <span>Cancelled</span>
            </div>
          </div>
        </div>
        
        <div style={{ height }}>
          <BigCalendar
            localizer={localizer}
            events={filteredEvents}
            startAccessor="start"
            endAccessor="end"
            titleAccessor="title"
            view={view}
            onView={handleViewChange}
            date={date}
            onNavigate={handleNavigate}
            onSelectEvent={handleSelectEvent}
            onSelectSlot={handleSelectSlot}
            selectable={selectable}
            eventPropGetter={eventStyleGetter}
            step={30}
            timeslots={2}
            min={new Date(2024, 0, 1, 8, 0)} // 8 AM
            max={new Date(2024, 0, 1, 18, 0)} // 6 PM
            formats={{
              timeGutterFormat: 'h:mm A',
              eventTimeRangeFormat: ({ start, end }) => 
                `${moment(start).format('h:mm A')} - ${moment(end).format('h:mm A')}`,
            }}
            components={{
              toolbar: (props) => (
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => props.onNavigate('PREV')}
                      className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => props.onNavigate('TODAY')}
                      className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
                    >
                      Today
                    </button>
                    <button
                      onClick={() => props.onNavigate('NEXT')}
                      className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
                    >
                      Next
                    </button>
                  </div>
                  
                  <h2 className="text-lg font-semibold text-gray-900">
                    {props.label}
                  </h2>
                  
                  <div className="flex items-center space-x-1">
                    {['month', 'week', 'day'].map((viewName) => (
                      <button
                        key={viewName}
                        onClick={() => props.onView(viewName as View)}
                        className={`px-3 py-1 text-sm border border-gray-300 rounded capitalize ${
                          props.view === viewName 
                            ? 'bg-blue-600 text-white border-blue-600' 
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        {viewName}
                      </button>
                    ))}
                  </div>
                </div>
              ),
            }}
          />
        </div>
      </div>
      
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}
