import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { User, UpdateUserData, ApiResponse } from '@/types/database';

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

// GET /api/users/[id] - Get a specific user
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
    const user = users.find(u => u.id === id);

    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Users can only view their own profile unless they're admin
    if (session.user.role !== 'admin' && session.user.id !== id) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json<ApiResponse<User>>({
      success: true,
      data: user,
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/users/[id] - Update a specific user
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
    const updateData: UpdateUserData = await request.json();

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Users can only update their own profile unless they're admin
    if (session.user.role !== 'admin' && session.user.id !== id) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    // Prevent non-admins from changing role or status
    if (session.user.role !== 'admin') {
      delete updateData.role;
      delete updateData.status;
    }

    // Prevent email changes for security (in a real app, this would require verification)
    if (session.user.role !== 'admin') {
      delete updateData.email;
    }

    // Update user
    users[userIndex] = {
      ...users[userIndex],
      ...updateData,
      updatedAt: new Date(),
    };

    return NextResponse.json<ApiResponse<User>>({
      success: true,
      data: users[userIndex],
      message: 'User updated successfully',
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/users/[id] - Delete a specific user
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins can delete users
    if (session.user.role !== 'admin') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const { id } = params;

    // Prevent deletion of current user
    if (session.user.id === id) {
      return NextResponse.json<ApiResponse>({ 
        success: false, 
        error: 'Cannot delete your own account' 
      }, { status: 400 });
    }

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'User not found' }, { status: 404 });
    }

    const deletedUser = users[userIndex];
    users.splice(userIndex, 1);

    return NextResponse.json<ApiResponse>({
      success: true,
      message: `User ${deletedUser.name} deleted successfully`,
    });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
