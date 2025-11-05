import { NextRequest, NextResponse } from "next/server"

// Define protected and public routes
const protectedRoutes = ["/dashboard"]
const authRoutes = ["/auth/login", "/auth/register"]

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname

  // Check if the current route is protected or auth
  const isProtectedRoute = protectedRoutes.some((route) =>
    path.startsWith(route)
  )
  const isAuthRoute = authRoutes.some((route) => path.startsWith(route))

  // Check if session cookie exists (simple check without decryption)
  const sessionCookie = req.cookies.get("elearning_session")
  const hasSession = !!sessionCookie

  // Redirect to /auth/login if accessing protected route without session
  if (isProtectedRoute && !hasSession) {
    const loginUrl = new URL("/auth/login", req.url)
    loginUrl.searchParams.set("from", path)
    return NextResponse.redirect(loginUrl)
  }

  // Redirect to /dashboard if user with session tries to access auth pages
  if (isAuthRoute && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }

  // Add pathname to request headers for conditional rendering in layouts
  const requestHeaders = new Headers(req.headers)
  requestHeaders.set("x-pathname", path)

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
}

// Routes middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - files with extensions (e.g., .png, .jpg, .svg, etc.)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\..*$).*)",
  ],
}
