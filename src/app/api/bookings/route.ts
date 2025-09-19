import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { Booking, CreateBookingData, UpdateBookingData, ApiResponse } from '@/types/database';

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

// GET /api/bookings - Get bookings with filtering
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || '';
    const type = searchParams.get('type') || '';
    const studentId = searchParams.get('studentId') || '';
    const instructorId = searchParams.get('instructorId') || '';

    let filteredBookings = bookings;

    // Apply role-based filtering
    if (session.user.role === 'student') {
      filteredBookings = filteredBookings.filter(booking => booking.studentId === session.user.id);
    } else if (session.user.role === 'instructor') {
      filteredBookings = filteredBookings.filter(booking => booking.instructorId === session.user.id);
    }
    // Admins can see all bookings

    // Apply additional filters
    if (status) {
      filteredBookings = filteredBookings.filter(booking => booking.status === status);
    }

    if (type) {
      filteredBookings = filteredBookings.filter(booking => booking.type === type);
    }

    if (studentId && session.user.role === 'admin') {
      filteredBookings = filteredBookings.filter(booking => booking.studentId === studentId);
    }

    if (instructorId && (session.user.role === 'admin' || session.user.role === 'instructor')) {
      filteredBookings = filteredBookings.filter(booking => booking.instructorId === instructorId);
    }

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedBookings = filteredBookings.slice(startIndex, endIndex);

    return NextResponse.json<ApiResponse<Booking[]>>({
      success: true,
      data: paginatedBookings,
      pagination: {
        page,
        limit,
        total: filteredBookings.length,
        totalPages: Math.ceil(filteredBookings.length / limit),
      },
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/bookings - Create a new booking
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const bookingData: CreateBookingData = await request.json();

    // Validate required fields
    if (!bookingData.title || !bookingData.scheduledDate || !bookingData.startTime || !bookingData.endTime || !bookingData.type) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'Missing required fields: title, scheduledDate, startTime, endTime, type' 
      }, { status: 400 });
    }

    // Students can only create bookings for themselves
    if (session.user.role === 'student') {
      bookingData.studentId = session.user.id;
    }

    // Validate studentId is provided for admin/instructor
    if (!bookingData.studentId) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'studentId is required' 
      }, { status: 400 });
    }

    // Check for scheduling conflicts
    const conflictingBooking = bookings.find(booking => 
      booking.instructorId === bookingData.instructorId &&
      booking.scheduledDate.toDateString() === new Date(bookingData.scheduledDate).toDateString() &&
      booking.status !== 'cancelled' &&
      (
        (bookingData.startTime >= booking.startTime && bookingData.startTime < booking.endTime) ||
        (bookingData.endTime > booking.startTime && bookingData.endTime <= booking.endTime) ||
        (bookingData.startTime <= booking.startTime && bookingData.endTime >= booking.endTime)
      )
    );

    if (conflictingBooking) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'Time slot is already booked' 
      }, { status: 409 });
    }

    // Create new booking
    const newBooking: Booking = {
      id: (bookings.length + 1).toString(),
      ...bookingData,
      scheduledDate: new Date(bookingData.scheduledDate),
      status: bookingData.status || 'scheduled',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    bookings.push(newBooking);

    return NextResponse.json<ApiResponse<Booking>>({
      success: true,
      data: newBooking,
      message: 'Booking created successfully',
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/bookings - Bulk update bookings
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { bookingIds, updateData }: { bookingIds: string[], updateData: UpdateBookingData } = await request.json();

    if (!bookingIds || !Array.isArray(bookingIds) || bookingIds.length === 0) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'bookingIds array is required' 
      }, { status: 400 });
    }

    const updatedBookings: Booking[] = [];

    for (const bookingId of bookingIds) {
      const bookingIndex = bookings.findIndex(booking => booking.id === bookingId);
      if (bookingIndex !== -1) {
        const booking = bookings[bookingIndex];
        
        // Check permissions
        if (session.user.role === 'student' && booking.studentId !== session.user.id) {
          continue; // Skip bookings that don't belong to the student
        }
        if (session.user.role === 'instructor' && booking.instructorId !== session.user.id) {
          continue; // Skip bookings that don't belong to the instructor
        }

        bookings[bookingIndex] = {
          ...booking,
          ...updateData,
          updatedAt: new Date(),
        };
        updatedBookings.push(bookings[bookingIndex]);
      }
    }

    return NextResponse.json<ApiResponse<Booking[]>>({
      success: true,
      data: updatedBookings,
      message: `${updatedBookings.length} bookings updated successfully`,
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/bookings - Bulk delete bookings
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { bookingIds }: { bookingIds: string[] } = await request.json();

    if (!bookingIds || !Array.isArray(bookingIds) || bookingIds.length === 0) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'bookingIds array is required' 
      }, { status: 400 });
    }

    const deletedCount = bookings.length;
    
    // Filter out bookings based on permissions
    bookings = bookings.filter(booking => {
      if (!bookingIds.includes(booking.id)) return true;
      
      // Check permissions
      if (session.user.role === 'student' && booking.studentId !== session.user.id) {
        return true; // Keep booking (no permission to delete)
      }
      if (session.user.role === 'instructor' && booking.instructorId !== session.user.id) {
        return true; // Keep booking (no permission to delete)
      }
      
      return false; // Delete booking
    });

    const actualDeletedCount = deletedCount - bookings.length;

    return NextResponse.json<ApiResponse>({
      success: true,
      message: `${actualDeletedCount} bookings deleted successfully`,
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
