import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export type UserRole = 'student' | 'instructor' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'inactive' | 'suspended';
}

export function useAuth(requiredRole?: UserRole | UserRole[]) {
  const { data: session, status } = useSession();
  const router = useRouter();

  const user = session?.user as AuthUser | undefined;
  const isLoading = status === 'loading';
  const isAuthenticated = !!session && !!user;

  // Check if user has required role
  const hasRole = (role: UserRole | UserRole[]): boolean => {
    if (!user) return false;
    
    if (Array.isArray(role)) {
      return role.includes(user.role);
    }
    
    return user.role === role;
  };

  // Check if user has permission (includes role hierarchy)
  const hasPermission = (permission: UserRole | UserRole[]): boolean => {
    if (!user) return false;

    // Admin has all permissions
    if (user.role === 'admin') return true;

    // Check specific permissions
    if (Array.isArray(permission)) {
      return permission.includes(user.role);
    }

    // Role hierarchy: admin > instructor > student
    const roleHierarchy: Record<UserRole, number> = {
      student: 1,
      instructor: 2,
      admin: 3,
    };

    return roleHierarchy[user.role] >= roleHierarchy[permission];
  };

  // Redirect if user doesn't have required role
  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.push('/auth/signin');
      return;
    }

    if (requiredRole && !hasRole(requiredRole)) {
      // Redirect based on user role
      switch (user?.role) {
        case 'admin':
          router.push('/dashboard/admin');
          break;
        case 'instructor':
          router.push('/dashboard/instructor');
          break;
        case 'student':
        default:
          router.push('/dashboard');
          break;
      }
    }
  }, [isLoading, isAuthenticated, user?.role, requiredRole, router]);

  return {
    user,
    isLoading,
    isAuthenticated,
    hasRole,
    hasPermission,
    isAdmin: user?.role === 'admin',
    isInstructor: user?.role === 'instructor',
    isStudent: user?.role === 'student',
  };
}

// Higher-order component for role-based access control
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  requiredRole?: UserRole | UserRole[]
) {
  return function AuthenticatedComponent(props: P) {
    const { isLoading, isAuthenticated, hasRole } = useAuth();

    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    if (!isAuthenticated) {
      return null; // useAuth hook will handle redirect
    }

    if (requiredRole && !hasRole(requiredRole)) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
            <p className="text-gray-600">You don't have permission to access this page.</p>
          </div>
        </div>
      );
    }

    return <Component {...props} />;
  };
}

// Permission-based component wrapper
export function PermissionGate({
  children,
  permission,
  fallback = null,
}: {
  children: React.ReactNode;
  permission: UserRole | UserRole[];
  fallback?: React.ReactNode;
}) {
  const { hasPermission } = useAuth();

  if (!hasPermission(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

// Role-based component wrapper
export function RoleGate({
  children,
  roles,
  fallback = null,
}: {
  children: React.ReactNode;
  roles: UserRole | UserRole[];
  fallback?: React.ReactNode;
}) {
  const { hasRole } = useAuth();

  if (!hasRole(roles)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
