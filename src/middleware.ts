import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const { pathname } = req.nextUrl;

    // Public routes that don't require authentication
    const publicRoutes = [
      '/',
      '/about',
      '/courses',
      '/contact',
      '/auth/signin',
      '/auth/signup',
      '/api/auth',
    ];

    // Check if the route is public
    const isPublicRoute = publicRoutes.some(route => 
      pathname.startsWith(route) || pathname === route
    );

    // Allow access to public routes
    if (isPublicRoute) {
      return NextResponse.next();
    }

    // Require authentication for protected routes
    if (!token) {
      const signInUrl = new URL('/auth/signin', req.url);
      signInUrl.searchParams.set('callbackUrl', req.url);
      return NextResponse.redirect(signInUrl);
    }

    // Role-based access control
    const userRole = token.role as string;

    // Admin routes - only admins can access
    if (pathname.startsWith('/dashboard/admin')) {
      if (userRole !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }

    // Instructor routes - only instructors and admins can access
    if (pathname.startsWith('/dashboard/instructor')) {
      if (userRole !== 'instructor' && userRole !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }

    // API route protection
    if (pathname.startsWith('/api/')) {
      // Admin-only API routes
      if (pathname.startsWith('/api/users') || 
          pathname.startsWith('/api/dashboard/stats')) {
        if (userRole !== 'admin' && userRole !== 'instructor') {
          return NextResponse.json(
            { error: 'Unauthorized' },
            { status: 403 }
          );
        }
      }

      // Instructor and Admin API routes
      if (pathname.startsWith('/api/bookings')) {
        if (userRole !== 'student' && userRole !== 'instructor' && userRole !== 'admin') {
          return NextResponse.json(
            { error: 'Unauthorized' },
            { status: 403 }
          );
        }
      }

      // Payment routes - all authenticated users
      if (pathname.startsWith('/api/payments')) {
        // All authenticated users can access their own payment data
        // Additional filtering will be done in the API route based on user ID
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        
        // Public routes don't require a token
        const publicRoutes = [
          '/',
          '/about',
          '/courses',
          '/contact',
          '/auth/signin',
          '/auth/signup',
        ];

        const isPublicRoute = publicRoutes.some(route => 
          pathname.startsWith(route) || pathname === route
        );

        if (isPublicRoute) {
          return true;
        }

        // All other routes require authentication
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};
