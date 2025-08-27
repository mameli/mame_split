import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { authHelpers } from '@/lib/supabase';

// DELETE /api/groups/[id]/members/[userId] - Remove a member from a group
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const { id, userId } = await params;

    // Get current user
    const currentUser = await authHelpers.getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is the creator of the group
    const { data: group } = await supabase
      .from('groups')
      .select('creator_id')
      .eq('id', id)
      .single();

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    if (group.creator_id !== currentUser.id) {
      return NextResponse.json({ error: 'Only group creator can remove members' }, { status: 403 });
    }

    // Don't allow removing the creator
    if (userId === group.creator_id) {
      return NextResponse.json({ error: 'Cannot remove group creator' }, { status: 400 });
    }

    // Remove the member
    const { error } = await supabase
      .from('group_members')
      .delete()
      .eq('group_id', id)
      .eq('user_id', userId);

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ message: 'Member removed successfully' });
  } catch (error) {
    console.error('Error removing member:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to remove member',
      },
      { status: 500 }
    );
  }
}