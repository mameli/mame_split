'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores';
import GroupsList from '@/components/groups/GroupsList';
import CreateGroupDialog from '@/components/groups/CreateGroupDialog';
import { authHelpers } from '@/lib/supabase';

export default function Home() {
  const { user, isAuthenticated, login } = useAuthStore();
  const router = useRouter();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Check if user is authenticated on mount
  useEffect(() => {
    console.log('🔍 DEBUG: Main Page auth check starting');
    console.log('🔍 DEBUG: Current isAuthenticated state:', isAuthenticated);
    console.log('🔍 DEBUG: Current user in store:', user);
    
    const checkAuth = async () => {
      try {
        console.log('🔍 DEBUG: Calling authHelpers.getCurrentUser()');
        const currentUser = await authHelpers.getCurrentUser();
        console.log('🔍 DEBUG: getCurrentUser result:', currentUser);
        
        if (currentUser) {
          console.log('🔍 DEBUG: User found, updating auth store');
          // Update auth store with current user
          login({
            id: currentUser.id,
            email: currentUser.email!,
            name: currentUser.user_metadata?.name || currentUser.email!.split('@')[0],
          });
        } else if (isAuthenticated) {
          console.log('🔍 DEBUG: No user but store says authenticated - redirecting to login');
          // User is not authenticated but store says they are - clear state
          router.push('/auth/login');
        }
      } catch (error) {
        console.error('🔍 DEBUG: Auth check failed:', error);
        console.log('🔍 DEBUG: Redirecting to login due to error');
        router.push('/auth/login');
      }
    };

    if (!isAuthenticated) {
      console.log('🔍 DEBUG: Not authenticated, running auth check');
      checkAuth();
    } else {
      console.log('🔍 DEBUG: Already authenticated, skipping auth check');
    }
  }, [isAuthenticated, login, router]);

  const handleCreateGroup = () => {
    setIsCreateDialogOpen(true);
  };

  // Show loading state while checking authentication
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Mame Split</h1>
        <p className="text-muted-foreground">
          Track shared expenses with your friends and groups
        </p>
        {user && (
          <p className="text-sm text-muted-foreground mt-2">
            Welcome back, {user.name}!
          </p>
        )}
      </div>
      
      <GroupsList onCreateGroup={handleCreateGroup} />
      
      <CreateGroupDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />
    </div>
  );
}
