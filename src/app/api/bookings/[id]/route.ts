import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { Booking, UpdateBookingData, ApiResponse } from '@/types/database';

// Mock database - In production, replace with actual database
let bookings: Booking[] = [
  {
    id: '1',
    studentId: '1',
    instructorId: '2',
    type: 'lesson',
    title: 'Basic Driving Lesson',
    scheduledDate: new Date('2024-02-15'),
    startTime: '10:00',
    endTime: '11:00',
    status: 'scheduled',
    price: 65,
    location: 'Main Office',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    studentId: '1',
    type: 'exam',
    title: 'Theory Test',
    scheduledDate: new Date('2024-02-20'),
    startTime: '14:00',
    endTime: '14:45',
    status: 'scheduled',
    price: 35,
    location: 'Testing Center',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
];

// GET /api/bookings/[id] - Get a specific booking
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const booking = bookings.find(b => b.id === id);

    if (!booking) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    // Check permissions
    if (session.user.role === 'student' && booking.studentId !== session.user.id) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    if (session.user.role === 'instructor' && booking.instructorId !== session.user.id) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json<ApiResponse<Booking>>({
      success: true,
      data: booking,
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/bookings/[id] - Update a specific booking
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const updateData: UpdateBookingData = await request.json();

    const bookingIndex = bookings.findIndex(b => b.id === id);
    if (bookingIndex === -1) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    const booking = bookings[bookingIndex];

    // Check permissions
    if (session.user.role === 'student' && booking.studentId !== session.user.id) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    if (session.user.role === 'instructor' && booking.instructorId !== session.user.id) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    // Students can only update certain fields
    if (session.user.role === 'student') {
      const allowedFields = ['notes'];
      const filteredUpdateData: UpdateBookingData = {};
      for (const key of allowedFields) {
        if (key in updateData) {
          filteredUpdateData[key as keyof UpdateBookingData] = updateData[key as keyof UpdateBookingData];
        }
      }
      Object.assign(updateData, filteredUpdateData);
    }

    // Check for scheduling conflicts if time/date is being updated
    if (updateData.scheduledDate || updateData.startTime || updateData.endTime) {
      const newDate = updateData.scheduledDate ? new Date(updateData.scheduledDate) : booking.scheduledDate;
      const newStartTime = updateData.startTime || booking.startTime;
      const newEndTime = updateData.endTime || booking.endTime;
      const instructorId = updateData.instructorId || booking.instructorId;

      const conflictingBooking = bookings.find(b => 
        b.id !== id &&
        b.instructorId === instructorId &&
        b.scheduledDate.toDateString() === newDate.toDateString() &&
        b.status !== 'cancelled' &&
        (
          (newStartTime >= b.startTime && newStartTime < b.endTime) ||
          (newEndTime > b.startTime && newEndTime <= b.endTime) ||
          (newStartTime <= b.startTime && newEndTime >= b.endTime)
        )
      );

      if (conflictingBooking) {
        return NextResponse.json<ApiResponse>({ 
          success: false, 
          error: 'Time slot is already booked' 
        }, { status: 409 });
      }
    }

    // Handle reschedule history
    if (updateData.scheduledDate && updateData.scheduledDate !== booking.scheduledDate.toISOString()) {
      const rescheduleEntry = {
        originalDate: booking.scheduledDate,
        newDate: new Date(updateData.scheduledDate),
        reason: updateData.notes || 'Rescheduled',
        timestamp: new Date(),
      };

      updateData.rescheduleHistory = [
        ...(booking.rescheduleHistory || []),
        rescheduleEntry,
      ];
    }

    // Update booking
    bookings[bookingIndex] = {
      ...booking,
      ...updateData,
      scheduledDate: updateData.scheduledDate ? new Date(updateData.scheduledDate) : booking.scheduledDate,
      updatedAt: new Date(),
    };

    return NextResponse.json<ApiResponse<Booking>>({
      success: true,
      data: bookings[bookingIndex],
      message: 'Booking updated successfully',
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/bookings/[id] - Delete a specific booking
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const bookingIndex = bookings.findIndex(b => b.id === id);

    if (bookingIndex === -1) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    const booking = bookings[bookingIndex];

    // Check permissions
    if (session.user.role === 'student' && booking.studentId !== session.user.id) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }
    if (session.user.role === 'instructor' && booking.instructorId !== session.user.id) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    // Check if booking can be cancelled (e.g., not already completed)
    if (booking.status === 'completed') {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'Cannot delete completed bookings' 
      }, { status: 400 });
    }

    const deletedBooking = bookings[bookingIndex];
    bookings.splice(bookingIndex, 1);

    return NextResponse.json<ApiResponse>({
      success: true,
      message: `Booking "${deletedBooking.title}" deleted successfully`,
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
