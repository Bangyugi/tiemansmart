import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function proxy(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request)
  const path = request.nextUrl.pathname

  // Bỏ qua các API route (API handler tự quản lý auth hoặc cho phép guest)
  if (path.startsWith('/api/')) {
    return supabaseResponse
  }

  const isPublicPath =
    path === '/' ||
    path === '/login' ||
    path === '/register' ||
    path === '/forgot-password' ||
    path === '/reset-password' ||
    path === '/unauthorized' ||
    path === '/blocked' ||
    path === '/robots.txt' ||
    path === '/manifest.json' ||
    path === '/sitemap.xml' ||
    path.startsWith('/auth/callback') ||
    path.startsWith('/auth/signout')

  // Helper function to redirect while preserving Supabase session cookies
  const redirectWithCookies = (targetPath: string) => {
    const url = request.nextUrl.clone()
    url.pathname = targetPath
    const response = NextResponse.redirect(url)
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      response.cookies.set(cookie.name, cookie.value, cookie)
    })
    return response
  }

  // Unauthenticated users attempting to access protected routes -> redirect to /login
  if (!user && !isPublicPath) {
    return redirectWithCookies('/login')
  }

  if (user) {
    const metadata = user.user_metadata || {}
    const role = metadata.role || 'CUSTOMER'
    const status = metadata.status || 'ACTIVE'
    const onboarded = metadata.onboarded === true

    // Miễn trừ redirect đối với callback và logout
    if (path.startsWith('/auth/')) {
      return supabaseResponse
    }

    // 2. Suspended users -> redirect to /blocked
    if (status === 'SUSPENDED' && path !== '/blocked') {
      return redirectWithCookies('/blocked')
    }

    // 3. Active users visiting /blocked -> redirect to home/dashboard
    if (status === 'ACTIVE' && path === '/blocked') {
      return redirectWithCookies(role === 'ADMIN' ? '/admin' : '/customer')
    }

    // 4. Users missing onboarding data -> redirect to /onboarding
    if (!onboarded && path !== '/onboarding' && path !== '/blocked' && path !== '/unauthorized') {
      return redirectWithCookies('/onboarding')
    }

    // 5. Already onboarded users visiting /onboarding -> redirect to dashboard
    if (onboarded && path === '/onboarding') {
      return redirectWithCookies(role === 'ADMIN' ? '/admin' : '/customer')
    }

    // 6. Logged in users trying to access login/register/root -> redirect to dashboard
    if (path === '/' || path === '/login' || path === '/register') {
      return redirectWithCookies(role === 'ADMIN' ? '/admin' : '/customer')
    }

    // 7. Role-Based Access Control (RBAC): CUSTOMER attempting to access /admin -> redirect to /unauthorized
    if (path.startsWith('/admin') && role !== 'ADMIN') {
      return redirectWithCookies('/unauthorized')
    }

    if (path.startsWith('/customer') && role === 'ADMIN') {
      return redirectWithCookies('/admin')
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|ico)$).*)',
  ],
}
