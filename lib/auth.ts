import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function requireAuth() {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()
  
  if (!session) {
    redirect('/login')
  }
  
  return session.user
}

export async function optionalAuth() {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()
  return session?.user || null
}