import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { Payment, CreatePaymentData, UpdatePaymentData, ApiResponse } from '@/types/database';

// Mock database - In production, replace with actual database
let payments: Payment[] = [
  {
    id: '1',
    userId: '1',
    bookingId: '1',
    amount: 65,
    currency: 'USD',
    status: 'completed',
    paymentMethod: 'card',
    transactionId: 'txn_1234567890',
    description: 'Basic Driving Lesson',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: '2',
    userId: '1',
    bookingId: '2',
    amount: 35,
    currency: 'USD',
    status: 'pending',
    paymentMethod: 'card',
    description: 'Theory Test',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
];

// GET /api/payments - Get payments with filtering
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
    const userId = searchParams.get('userId') || '';
    const paymentMethod = searchParams.get('paymentMethod') || '';

    let filteredPayments = payments;

    // Apply role-based filtering
    if (session.user.role === 'student') {
      filteredPayments = filteredPayments.filter(payment => payment.userId === session.user.id);
    }
    // Instructors and admins can see all payments (instructors for their earnings)

    // Apply additional filters
    if (status) {
      filteredPayments = filteredPayments.filter(payment => payment.status === status);
    }

    if (userId && session.user.role === 'admin') {
      filteredPayments = filteredPayments.filter(payment => payment.userId === userId);
    }

    if (paymentMethod) {
      filteredPayments = filteredPayments.filter(payment => payment.paymentMethod === paymentMethod);
    }

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedPayments = filteredPayments.slice(startIndex, endIndex);

    return NextResponse.json<ApiResponse<Payment[]>>({
      success: true,
      data: paginatedPayments,
      pagination: {
        page,
        limit,
        total: filteredPayments.length,
        totalPages: Math.ceil(filteredPayments.length / limit),
      },
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/payments - Create a new payment
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const paymentData: CreatePaymentData = await request.json();

    // Validate required fields
    if (!paymentData.amount || !paymentData.currency || !paymentData.paymentMethod || !paymentData.description) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'Missing required fields: amount, currency, paymentMethod, description' 
      }, { status: 400 });
    }

    // Students can only create payments for themselves
    if (session.user.role === 'student') {
      paymentData.userId = session.user.id;
    }

    // Validate userId is provided for admin
    if (!paymentData.userId) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'userId is required' 
      }, { status: 400 });
    }

    // Create new payment
    const newPayment: Payment = {
      id: (payments.length + 1).toString(),
      ...paymentData,
      status: paymentData.status || 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    payments.push(newPayment);

    return NextResponse.json<ApiResponse<Payment>>({
      success: true,
      data: newPayment,
      message: 'Payment created successfully',
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/payments - Bulk update payments
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins can bulk update payments
    if (session.user.role !== 'admin') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const { paymentIds, updateData }: { paymentIds: string[], updateData: UpdatePaymentData } = await request.json();

    if (!paymentIds || !Array.isArray(paymentIds) || paymentIds.length === 0) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'paymentIds array is required' 
      }, { status: 400 });
    }

    const updatedPayments: Payment[] = [];

    for (const paymentId of paymentIds) {
      const paymentIndex = payments.findIndex(payment => payment.id === paymentId);
      if (paymentIndex !== -1) {
        payments[paymentIndex] = {
          ...payments[paymentIndex],
          ...updateData,
          updatedAt: new Date(),
        };
        updatedPayments.push(payments[paymentIndex]);
      }
    }

    return NextResponse.json<ApiResponse<Payment[]>>({
      success: true,
      data: updatedPayments,
      message: `${updatedPayments.length} payments updated successfully`,
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/payments - Bulk delete payments
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins can delete payments
    if (session.user.role !== 'admin') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const { paymentIds }: { paymentIds: string[] } = await request.json();

    if (!paymentIds || !Array.isArray(paymentIds) || paymentIds.length === 0) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'paymentIds array is required' 
      }, { status: 400 });
    }

    const deletedCount = payments.length;
    payments = payments.filter(payment => !paymentIds.includes(payment.id));
    const actualDeletedCount = deletedCount - payments.length;

    return NextResponse.json<ApiResponse>({
      success: true,
      message: `${actualDeletedCount} payments deleted successfully`,
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
