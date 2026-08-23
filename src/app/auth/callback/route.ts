import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next')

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

    // If callback requested a explicit next path (e.g. /reset-password)
    if (next) {
      return NextResponse.redirect(`${origin}${next}`)
    }

    // Check if user has complete Prisma profile
    let dbUser = null
    try {
      dbUser = await prisma.user.findUnique({
        where: { id: data.user.id }
      })
    } catch (dbErr) {
      console.error('Prisma query error during OAuth callback:', dbErr)
      return NextResponse.redirect(`${origin}/onboarding`)
    }

    // If missing Prisma user or missing valid phone/companyId -> redirect to /onboarding
    if (
      !dbUser ||
      !dbUser.phone ||
      dbUser.phone === '0000000000' ||
      dbUser.phone.startsWith('TEMP_') ||
      !dbUser.companyId
    ) {
      return NextResponse.redirect(`${origin}/onboarding`)
    }

    // Sync Supabase user metadata to enable zero-latency middleware checks
    await supabase.auth.updateUser({
      data: {
        full_name: dbUser.fullName,
        role: dbUser.role,
        status: dbUser.status,
        onboarded: true,
      }
    })

    if (dbUser.status === 'SUSPENDED') {
      return NextResponse.redirect(`${origin}/blocked`)
    }

    const redirectPath = dbUser.role === 'ADMIN' ? '/admin' : '/customer'
    return NextResponse.redirect(`${origin}${redirectPath}`)
  } catch (err) {
    console.error('Unhandled error in OAuth callback route:', err)
    return NextResponse.redirect(`${origin}/login?error=server_error`)
  }
}
