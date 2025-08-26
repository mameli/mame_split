// @ts-nocheck: Disable TypeScript checking for this file
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import type { Database } from '@/lib/db/types'
import type { User } from '@supabase/supabase-js'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (error) {
      console.error('Error exchanging code for session:', error)
      return NextResponse.redirect(requestUrl.origin + '/login?error=auth-failed')
    }

    // Sync user to application database
    if (data.user) {
      try {
        // First try to get the user to see if they exist
        const { data: existingUser, error: fetchError } = await supabase
          .from('users')
          .select('id')
          .eq('id', data.user.id)
          .single()

        // If user doesn't exist, create them
        if (fetchError || !existingUser) {
          const { error: insertError } = await supabase
            .from('users')
            .insert({
              id: data.user.id,
              email: data.user.email!,
              display_name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || null,
              avatar_url: data.user.user_metadata?.avatar_url || null,
              created_at: new Date().toISOString()
            })

          if (insertError) {
            console.error('Error inserting user:', insertError)
          }
        }
      } catch (syncError) {
        console.error('Error syncing user to database:', syncError)
      }
    }
  }

  // URL to redirect to after sign in process completes
  return NextResponse.redirect(requestUrl.origin + '/groups')
}