'use client';

import { useState } from 'react';
import GroupsList from '@/components/groups/GroupsList';
import CreateGroupDialog from '@/components/groups/CreateGroupDialog';

export default function Home() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const handleCreateGroup = () => {
    setIsCreateDialogOpen(true);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Mame Split</h1>
        <p className="text-muted-foreground">
          Track shared expenses with your friends and groups
        </p>
      </div>
      
      <GroupsList onCreateGroup={handleCreateGroup} />
      
      <CreateGroupDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />
    </div>
  );
}
