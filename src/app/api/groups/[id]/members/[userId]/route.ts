import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { authHelpers } from '@/lib/supabase';

// DELETE /api/groups/[id]/members/[userId] - Remove a member from a group
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; userId: string } }
) {
  try {
    const groupId = params.id;
    const userId = params.userId;

    // Get current user
    const user = await authHelpers.getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is the creator of the group
    const { data: group, error: groupError } = await supabase
      .from('groups')
      .select('creator_id')
      .eq('id', groupId)
      .single();

    if (groupError || !group || group.creator_id !== user.id) {
      return NextResponse.json({ error: 'Only group creators can remove members' }, { status: 403 });
    }

    // Check if the member exists in the group
    const { data: member, error: memberError } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', groupId)
      .eq('user_id', userId)
      .single();

    if (memberError || !member) {
      return NextResponse.json({ error: 'Member not found in group' }, { status: 404 });
    }

    // Don't allow removing the creator
    if (userId === group.creator_id) {
      return NextResponse.json({ error: 'Cannot remove the group creator' }, { status: 400 });
    }

    // Remove the member
    const { error } = await supabase
      .from('group_members')
      .delete()
      .eq('id', member.id);

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing member:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to remove member' },
      { status: 500 }
    );
  }
}