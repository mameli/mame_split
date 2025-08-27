'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores';
import { authHelpers } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
  requireAuth?: boolean;
}

export function ProtectedRoute({
  children,
  redirectTo = '/auth/login',
  requireAuth = true
}: ProtectedRouteProps) {
  const { isAuthenticated, login } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);

  // Ensure we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const checkAuth = async () => {
      try {
        const currentUser = await authHelpers.getCurrentUser();
        
        if (currentUser) {
          // Update auth store with current user
          login({
            id: currentUser.id,
            email: currentUser.email!,
            name: currentUser.user_metadata?.name || currentUser.email!.split('@')[0],
          });
          
          // If we require auth and user is authenticated, allow access
          if (requireAuth) {
            setLoading(false);
            return;
          }
        } else {
          // No user found
          if (requireAuth) {
            // Redirect to login if auth is required
            router.push(redirectTo);
            setLoading(false);
            return;
          }
        }
        
        // If we don't require auth and user is not authenticated, allow access
        setLoading(false);
      } catch (error) {
        console.error('Auth check failed:', error);
        if (requireAuth) {
          router.push(redirectTo);
        }
        setLoading(false);
      }
    };

    checkAuth();
  }, [requireAuth, redirectTo, login, router, isClient]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin border-b-2 border-primary mx-auto" />
          <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // If auth is required and user is not authenticated, redirect
  if (requireAuth && !isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  // If auth is not required and user is authenticated, redirect to dashboard
  if (!requireAuth && isAuthenticated) {
    router.push('/');
    return null;
  }

  return <>{children}</>;
}