
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    if (path.startsWith("/admin")) {
      const userEmail = token?.email;
      const userRole = token?.role;

      const isAdmin =
        userEmail === "febiemosura983@gmail.com" ||
        userEmail === "superadmin@gmail.com" ||
        userRole === "admin";

      const isStaff = isAdmin || userRole === "staff";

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
  matcher: ["/admin/:path*"],
};
