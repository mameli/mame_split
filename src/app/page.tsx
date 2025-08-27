'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores';
import GroupsList from '@/components/groups/GroupsList';
import CreateGroupDialog from '@/components/groups/CreateGroupDialog';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { UserProfile } from '@/components/auth/UserProfile';

export default function Home() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const handleCreateGroup = () => {
    setIsCreateDialogOpen(true);
  };

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold mb-2">Mame Split</h1>
              <p className="text-muted-foreground">
                Track shared expenses with your friends and groups
              </p>
            </div>
            <UserProfile />
          </div>
        </div>
        
        <GroupsList onCreateGroup={handleCreateGroup} />
        
        <CreateGroupDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
        />
      </div>
    </ProtectedRoute>
  );
}
