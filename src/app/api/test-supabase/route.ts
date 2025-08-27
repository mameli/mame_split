import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    // Test basic Supabase connection
    const { data, error, count } = await supabase
      .from('groups')
      .select('*', { count: 'exact', head: true });

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
          details: error,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Supabase connection successful',
      count,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to connect to Supabase',
        details: error,
      },
      { status: 500 }
    );
  }
}
