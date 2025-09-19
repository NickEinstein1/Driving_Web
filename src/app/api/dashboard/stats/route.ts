import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { StudentStats, InstructorStats, AdminStats, ApiResponse } from '@/types/database';

// Mock data - In production, this would come from database queries
const mockUsers = [
  { id: '1', role: 'student', status: 'active' },
  { id: '2', role: 'instructor', status: 'active' },
  { id: '3', role: 'admin', status: 'active' },
  { id: '4', role: 'student', status: 'active' },
  { id: '5', role: 'student', status: 'inactive' },
];

const mockBookings = [
  { id: '1', studentId: '1', instructorId: '2', status: 'completed', price: 65, type: 'lesson' },
  { id: '2', studentId: '1', instructorId: '2', status: 'scheduled', price: 35, type: 'exam' },
  { id: '3', studentId: '4', instructorId: '2', status: 'completed', price: 75, type: 'lesson' },
  { id: '4', studentId: '4', instructorId: '2', status: 'scheduled', price: 65, type: 'lesson' },
];

const mockPayments = [
  { id: '1', userId: '1', amount: 65, status: 'completed' },
  { id: '2', userId: '1', amount: 35, status: 'pending' },
  { id: '3', userId: '4', amount: 75, status: 'completed' },
];

const mockExams = [
  { id: '1', studentId: '1', status: 'passed', score: 85 },
  { id: '2', studentId: '4', status: 'failed', score: 65 },
];

// GET /api/dashboard/stats - Get dashboard statistics based on user role
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const userRole = session.user.role;

    switch (userRole) {
      case 'student':
        const studentStats = calculateStudentStats(userId);
        return NextResponse.json<ApiResponse<StudentStats>>({
          success: true,
          data: studentStats,
        });

      case 'instructor':
        const instructorStats = calculateInstructorStats(userId);
        return NextResponse.json<ApiResponse<InstructorStats>>({
          success: true,
          data: instructorStats,
        });

      case 'admin':
        const adminStats = calculateAdminStats();
        return NextResponse.json<ApiResponse<AdminStats>>({
          success: true,
          data: adminStats,
        });

      default:
        return NextResponse.json<ApiResponse>({ 
          success: false, 
          error: 'Invalid user role' 
        }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json<ApiResponse>({ 
      success: false, 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

function calculateStudentStats(studentId: string): StudentStats {
  const studentBookings = mockBookings.filter(booking => booking.studentId === studentId);
  const studentPayments = mockPayments.filter(payment => payment.userId === studentId);
  const studentExams = mockExams.filter(exam => exam.studentId === studentId);

  const totalLessons = studentBookings.filter(booking => booking.type === 'lesson').length;
  const completedLessons = studentBookings.filter(
    booking => booking.type === 'lesson' && booking.status === 'completed'
  ).length;
  const upcomingBookings = studentBookings.filter(booking => booking.status === 'scheduled').length;
  const totalSpent = studentPayments
    .filter(payment => payment.status === 'completed')
    .reduce((sum, payment) => sum + payment.amount, 0);
  
  const examsPassed = studentExams.filter(exam => exam.status === 'passed').length;
  const examsFailed = studentExams.filter(exam => exam.status === 'failed').length;
  
  // Mock average rating - in real app, this would be calculated from lesson progress records
  const averageRating = 4.2;

  return {
    totalLessons,
    completedLessons,
    upcomingBookings,
    totalSpent,
    averageRating,
    examsPassed,
    examsFailed,
  };
}

function calculateInstructorStats(instructorId: string): InstructorStats {
  const instructorBookings = mockBookings.filter(booking => booking.instructorId === instructorId);
  const uniqueStudents = new Set(instructorBookings.map(booking => booking.studentId));

  const totalStudents = uniqueStudents.size;
  const totalLessons = instructorBookings.filter(booking => booking.type === 'lesson').length;
  const upcomingLessons = instructorBookings.filter(
    booking => booking.type === 'lesson' && booking.status === 'scheduled'
  ).length;
  const completedLessons = instructorBookings.filter(
    booking => booking.type === 'lesson' && booking.status === 'completed'
  ).length;
  
  const totalEarnings = instructorBookings
    .filter(booking => booking.status === 'completed')
    .reduce((sum, booking) => sum + booking.price, 0);
  
  const activeBookings = instructorBookings.filter(booking => booking.status === 'scheduled').length;
  
  // Mock completion rate and average rating
  const completionRate = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
  const averageRating = 4.7;

  return {
    totalStudents,
    totalLessons,
    upcomingLessons,
    totalEarnings,
    averageRating,
    completionRate,
    activeBookings,
  };
}

function calculateAdminStats(): AdminStats {
  const totalUsers = mockUsers.length;
  const totalInstructors = mockUsers.filter(user => user.role === 'instructor').length;
  const totalStudents = mockUsers.filter(user => user.role === 'student').length;
  const totalBookings = mockBookings.length;
  const activeBookings = mockBookings.filter(booking => booking.status === 'scheduled').length;
  const completedLessons = mockBookings.filter(
    booking => booking.type === 'lesson' && booking.status === 'completed'
  ).length;
  
  const totalRevenue = mockPayments
    .filter(payment => payment.status === 'completed')
    .reduce((sum, payment) => sum + payment.amount, 0);
  
  const pendingPayments = mockPayments.filter(payment => payment.status === 'pending').length;

  return {
    totalUsers,
    totalInstructors,
    totalStudents,
    totalBookings,
    totalRevenue,
    activeBookings,
    completedLessons,
    pendingPayments,
  };
}
