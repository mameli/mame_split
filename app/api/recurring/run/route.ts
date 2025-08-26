import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Create a Supabase client with service role key for server-side operations
    const supabase = createClient()
    
    // Set the auth context to service role
    // This allows us to bypass RLS and run the function with full privileges
    const { data: { session } } = await supabase.auth.getSession()
    
    // Run the recurring rules function
    const { data, error } = await supabase.rpc('run_recurring_rules')
    
    if (error) {
      console.error('Error running recurring rules:', error)
      return NextResponse.json({ error: 'Failed to run recurring rules' }, { status: 500 })
    }
    
    return NextResponse.json({ message: 'Recurring rules executed successfully', data })
  } catch (error) {
    console.error('Unexpected error running recurring rules:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}