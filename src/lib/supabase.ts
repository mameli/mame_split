// Supabase client configuration for the Mame Split application

import { createClient } from '@supabase/supabase-js';
import { createBrowserClient } from '@supabase/ssr';
import { createServerClient } from '@supabase/ssr';

// Environment variables - Add diagnostic logging
console.log('🔍 DEBUG: Environment variables check');
console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'SET' : 'MISSING');
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'SET' : 'MISSING');
console.log('SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SET' : 'MISSING');
console.log('Environment loaded on:', typeof window === 'undefined' ? 'SERVER' : 'CLIENT');

// Environment variables - Use safe access with fallback
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Validate environment variables with better error handling
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ ERROR: Missing required Supabase environment variables');
  console.error('supabaseUrl:', supabaseUrl);
  console.error('supabaseAnonKey:', supabaseAnonKey);
  throw new Error('Missing required Supabase environment variables. Please check your .env.local file.');
}

// Create a single supabase client for interacting with your database
// Only create it when needed to avoid environment variable issues during import
let supabaseInstance: any = null;

export const getSupabaseClient = () => {
  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return supabaseInstance;
};

// Export the instance for backward compatibility
export const supabase = getSupabaseClient();

// Server-side Supabase client (for API routes and server components)
export const createServerSupabaseClient = () => {
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return [];
      },
      setAll() {
        // No-op for server-side
      },
    },
  });
};

// Browser-side Supabase client (for client components)
export const createBrowserSupabaseClient = () => {
  if (typeof window === 'undefined') {
    return createServerSupabaseClient();
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
};

// Service role client (for admin operations) - only create if service role key is available
export const supabaseService = supabaseServiceRoleKey
  ? createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null;

// Database table references
export const tables = {
  users: 'users',
  groups: 'groups',
  groupMembers: 'group_members',
  expenses: 'expenses',
  expenseSplits: 'expense_splits',
};

// Auth helper functions
export const authHelpers = {
  // Sign up new user
  signUp: async (email: string, password: string, name: string) => {
    const supabaseClient = typeof window === 'undefined'
      ? getSupabaseClient()
      : createBrowserSupabaseClient();
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    });

    if (error) {
      throw new Error(`Sign up failed: ${error.message}`);
    }

    return { data, error };
  },

  // Sign in user
  signIn: async (email: string, password: string) => {
    const supabaseClient = typeof window === 'undefined'
      ? getSupabaseClient()
      : createBrowserSupabaseClient();
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error(`Sign in failed: ${error.message}`);
    }

    return { data, error };
  },

  // Sign out user
  signOut: async () => {
    const supabaseClient = typeof window === 'undefined'
      ? getSupabaseClient()
      : createBrowserSupabaseClient();
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      throw new Error(`Sign out failed: ${error.message}`);
    }
  },

  // Get current user
  getCurrentUser: async () => {
    const supabaseClient = typeof window === 'undefined'
      ? getSupabaseClient()
      : createBrowserSupabaseClient();
    const {
      data: { user },
      error,
    } = await supabaseClient.auth.getUser();
    if (error) {
      throw new Error(`Failed to get current user: ${error.message}`);
    }
    return user;
  },

  // Get current session
  getCurrentSession: async () => {
    const {
      data: { session },
      error,
    } = await getSupabaseClient().auth.getSession();
    if (error) {
      throw new Error(`Failed to get current session: ${error.message}`);
    }
    return session;
  },

  // Reset password
  resetPassword: async (email: string) => {
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      throw new Error(`Password reset failed: ${error.message}`);
    }

    return true;
  },
};

// Database helper functions
export const dbHelpers = {
  // Generic fetch function
  fetch: async <T>(
    table: string,
    options: {
      select?: string;
      eq?: Record<string, unknown>;
      gt?: Record<string, unknown>;
      lt?: Record<string, unknown>;
      order?: string;
      limit?: number;
      offset?: number;
    } = {}
  ) => {
    let query = getSupabaseClient().from(table).select(options.select || '*');

    // Apply filters
    if (options.eq) {
      Object.entries(options.eq).forEach(([key, value]) => {
        query = query.eq(key, value);
      });
    }

    if (options.gt) {
      Object.entries(options.gt).forEach(([key, value]) => {
        query = query.gt(key, value);
      });
    }

    if (options.lt) {
      Object.entries(options.lt).forEach(([key, value]) => {
        query = query.lt(key, value);
      });
    }

    // Apply ordering
    if (options.order) {
      query = query.order(options.order);
    }

    // Apply pagination
    if (options.limit) {
      query = query.limit(options.limit);
    }

    // Note: offset is not available in all Supabase versions
    // if (options.offset) {
    //   query = query.offset(options.offset);
    // }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Failed to fetch from ${table}: ${error.message}`);
    }

    return data as T[];
  },

  // Generic insert function
  insert: async <T>(table: string, data: T) => {
    const { data: insertedData, error } = await getSupabaseClient().from(table).insert(data).select().single();

    if (error) {
      throw new Error(`Failed to insert into ${table}: ${error.message}`);
    }

    return insertedData as T;
  },

  // Generic update function
  update: async <T>(table: string, id: string, data: Partial<T>) => {
    const { data: updatedData, error } = await getSupabaseClient()
      .from(table)
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update ${table}: ${error.message}`);
    }

    return updatedData as T;
  },

  // Generic delete function
  delete: async (table: string, id: string) => {
    const { error } = await getSupabaseClient().from(table).delete().eq('id', id);

    if (error) {
      throw new Error(`Failed to delete from ${table}: ${error.message}`);
    }

    return true;
  },
};

// Real-time subscriptions
export const subscriptions = {
  // Subscribe to group changes
  subscribeToGroup: (groupId: string, callback: (payload: unknown) => void) => {
    return getSupabaseClient()
      .channel(`group-${groupId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'groups',
          filter: `id=eq.${groupId}`,
        },
        callback
      )
      .subscribe();
  },

  // Subscribe to expense changes
  subscribeToExpenses: (groupId: string, callback: (payload: unknown) => void) => {
    return getSupabaseClient()
      .channel(`expenses-${groupId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'expenses',
          filter: `group_id=eq.${groupId}`,
        },
        callback
      )
      .subscribe();
  },

  // Subscribe to group member changes
  subscribeToGroupMembers: (groupId: string, callback: (payload: unknown) => void) => {
    return getSupabaseClient()
      .channel(`group-members-${groupId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'group_members',
          filter: `group_id=eq.${groupId}`,
        },
        callback
      )
      .subscribe();
  },
};

// Error handling
export const handleSupabaseError = (error: unknown) => {
  console.error('Supabase error:', error);

  // Type guard to check if error has the expected Supabase error structure
  if (error && typeof error === 'object' && 'code' in error) {
    const supabaseError = error as { code: string; message?: string };

    switch (supabaseError.code) {
      case 'PGRST116':
        return 'Resource not found';
      case 'PGRST301':
        return 'Row not found';
      case '23505':
        return 'Duplicate entry';
      case '23503':
        return 'Foreign key constraint violation';
      default:
        return supabaseError.message || 'Unknown error';
    }
  }

  return 'Unknown error';
};

// Utility functions
export const utils = {
  // Format currency
  formatCurrency: (amount: number, currency = 'EUR') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  },

  // Format date
  formatDate: (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  },

  // Generate unique ID
  generateId: () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },
};
