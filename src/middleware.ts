import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request)
  const path = request.nextUrl.pathname

  const isPublicPath =
    path === '/' ||
    path === '/login' ||
    path === '/register' ||
    path === '/forgot-password' ||
    path === '/reset-password' ||
    path === '/unauthorized' ||
    path.startsWith('/auth/callback')

  // 1. Unauthenticated users attempting to access /admin -> redirect to /unauthorized
  if (!user && path.startsWith('/admin')) {
    const url = request.nextUrl.clone()
    url.pathname = '/unauthorized'
    return NextResponse.redirect(url)
  }

  // Unauthenticated users attempting to access other protected routes -> redirect to /login
  if (!user && !isPublicPath) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user) {
    const metadata = user.user_metadata || {}
    const role = metadata.role || 'CUSTOMER'
    const status = metadata.status || 'ACTIVE'
    const onboarded = metadata.onboarded ?? true

    // 2. Suspended users -> redirect to /blocked
    if (status === 'SUSPENDED' && path !== '/blocked') {
      const url = request.nextUrl.clone()
      url.pathname = '/blocked'
      return NextResponse.redirect(url)
    }

    // 3. Active users visiting /blocked -> redirect to home/dashboard
    if (status === 'ACTIVE' && path === '/blocked') {
      const url = request.nextUrl.clone()
      url.pathname = role === 'ADMIN' ? '/admin' : '/customer'
      return NextResponse.redirect(url)
    }

    // 4. Users missing onboarding data -> redirect to /onboarding
    if (!onboarded && path !== '/onboarding' && path !== '/blocked' && path !== '/unauthorized') {
      const url = request.nextUrl.clone()
      url.pathname = '/onboarding'
      return NextResponse.redirect(url)
    }

    // 5. Already onboarded users visiting /onboarding -> redirect to dashboard
    if (onboarded && path === '/onboarding') {
      const url = request.nextUrl.clone()
      url.pathname = role === 'ADMIN' ? '/admin' : '/customer'
      return NextResponse.redirect(url)
    }

    // 6. Logged in users trying to access login/register -> redirect to dashboard
    if (path === '/login' || path === '/register') {
      const url = request.nextUrl.clone()
      url.pathname = role === 'ADMIN' ? '/admin' : '/customer'
      return NextResponse.redirect(url)
    }

    // 7. Role-Based Access Control (RBAC): CUSTOMER attempting to access /admin -> redirect to /unauthorized
    if (path.startsWith('/admin') && role !== 'ADMIN') {
      const url = request.nextUrl.clone()
      url.pathname = '/unauthorized'
      return NextResponse.redirect(url)
    }

    if (path.startsWith('/customer') && role === 'ADMIN') {
      const url = request.nextUrl.clone()
      url.pathname = '/admin'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
