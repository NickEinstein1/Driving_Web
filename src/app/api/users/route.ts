import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { User, CreateUserData, UpdateUserData, ApiResponse, QueryParams } from '@/types/database';

// Mock database - In production, replace with actual database
let users: User[] = [
  {
    id: '1',
    email: 'demo@blesseddriving.com',
    name: 'Demo Student',
    phone: '(555) 123-4567',
    role: 'student',
    status: 'active',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    email: 'instructor@blesseddriving.com',
    name: 'John Instructor',
    phone: '(555) 234-5678',
    role: 'instructor',
    status: 'active',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '3',
    email: 'admin@blesseddriving.com',
    name: 'Admin User',
    phone: '(555) 345-6789',
    role: 'admin',
    status: 'active',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
];

// GET /api/users - Get all users with pagination and filtering
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins can view all users
    if (session.user.role !== 'admin') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const role = searchParams.get('role') || '';
    const status = searchParams.get('status') || '';

    let filteredUsers = users;

    // Apply filters
    if (search) {
      filteredUsers = filteredUsers.filter(user => 
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (role) {
      filteredUsers = filteredUsers.filter(user => user.role === role);
    }

    if (status) {
      filteredUsers = filteredUsers.filter(user => user.status === status);
    }

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

    return NextResponse.json<ApiResponse<User[]>>({
      success: true,
      data: paginatedUsers,
      pagination: {
        page,
        limit,
        total: filteredUsers.length,
        totalPages: Math.ceil(filteredUsers.length / limit),
      },
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/users - Create a new user
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins can create users
    if (session.user.role !== 'admin') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const userData: CreateUserData = await request.json();

    // Validate required fields
    if (!userData.email || !userData.name || !userData.role) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'Missing required fields: email, name, role' 
      }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = users.find(user => user.email === userData.email);
    if (existingUser) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'User with this email already exists' 
      }, { status: 409 });
    }

    // Create new user
    const newUser: User = {
      id: (users.length + 1).toString(),
      ...userData,
      status: userData.status || 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    users.push(newUser);

    return NextResponse.json<ApiResponse<User>>({
      success: true,
      data: newUser,
      message: 'User created successfully',
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/users - Bulk update users
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins can bulk update users
    if (session.user.role !== 'admin') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const { userIds, updateData }: { userIds: string[], updateData: UpdateUserData } = await request.json();

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'userIds array is required' 
      }, { status: 400 });
    }

    const updatedUsers: User[] = [];

    for (const userId of userIds) {
      const userIndex = users.findIndex(user => user.id === userId);
      if (userIndex !== -1) {
        users[userIndex] = {
          ...users[userIndex],
          ...updateData,
          updatedAt: new Date(),
        };
        updatedUsers.push(users[userIndex]);
      }
    }

    return NextResponse.json<ApiResponse<User[]>>({
      success: true,
      data: updatedUsers,
      message: `${updatedUsers.length} users updated successfully`,
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/users - Bulk delete users
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins can delete users
    if (session.user.role !== 'admin') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const { userIds }: { userIds: string[] } = await request.json();

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'userIds array is required' 
      }, { status: 400 });
    }

    // Prevent deletion of current user
    if (userIds.includes(session.user.id)) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'Cannot delete your own account' 
      }, { status: 400 });
    }

    const deletedCount = users.length;
    users = users.filter(user => !userIds.includes(user.id));
    const actualDeletedCount = deletedCount - users.length;

    return NextResponse.json<ApiResponse>({
      success: true,
      message: `${actualDeletedCount} users deleted successfully`,
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
