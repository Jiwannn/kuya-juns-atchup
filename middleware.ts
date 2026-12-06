import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    
    // Allow checkout for any authenticated user
    if (path.startsWith("/checkout")) {
      return NextResponse.next();
    }
    
    // For admin routes, check if user is admin OR staff
    if (path.startsWith("/admin")) {
      const userEmail = token?.email;
      const userRole = token?.role;
      
      const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === "admin";
      const isStaff = isAdmin || userRole === "staff"; // <-- ADDED THIS
      
      if (!isStaff) {
        return NextResponse.redirect(new URL("/", req.url));
      }
    }
    
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/checkout"]
};