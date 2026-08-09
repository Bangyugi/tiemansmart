import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=no_code`)
  }

  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (error || !data.user) {
      console.error('Supabase Auth exchange error:', error)
      return NextResponse.redirect(`${origin}/login?error=oauth_failed`)
    }

    // Check if user has complete Prisma profile
    let dbUser = null
    try {
      dbUser = await prisma.user.findUnique({
        where: { id: data.user.id }
      })
    } catch (dbErr) {
      console.error('Prisma query error during OAuth callback:', dbErr)
      // Fallback: If DB query fails, redirect to onboarding so user can complete info
      return NextResponse.redirect(`${origin}/onboarding`)
    }

    // If missing Prisma user or missing phone/companyId -> redirect to /onboarding
    if (!dbUser || !dbUser.phone || !dbUser.companyId) {
      return NextResponse.redirect(`${origin}/onboarding`)
    }

    const redirectPath = dbUser.role === 'ADMIN' ? '/admin' : '/customer'
    return NextResponse.redirect(`${origin}${redirectPath}`)
  } catch (err) {
    console.error('Unhandled error in OAuth callback route:', err)
    return NextResponse.redirect(`${origin}/login?error=server_error`)
  }
}
