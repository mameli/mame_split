import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { authHelpers } from '@/lib/supabase';
import { withGroupAccess, canManageGroup } from '@/lib/group-isolation';

// GET /api/groups/[id] - Fetch a specific group
const getGroupHandler = async (request: NextRequest, groupId: string, group: any) => {
  // Fetch the group with related data
  const { data: completeGroup, error } = await supabase
    .from('groups')
    .select(
      `
      *,
      creator:users(name, email),
      members:group_members(
        id,
        user_id,
        name,
        email,
        joined_at
      )
    `
    )
    .eq('id', groupId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }
    throw new Error(error.message);
  }

  return NextResponse.json(completeGroup);
};

export const GET = withGroupAccess(getGroupHandler);

// PUT /api/groups/[id] - Update a group
const updateGroupHandler = async (request: NextRequest, groupId: string, group: any) => {
  // Check if user is the creator
  const canManage = await canManageGroup(groupId, group.creator_id);
  if (!canManage) {
    return NextResponse.json({ error: 'Only group creator can update group' }, { status: 403 });
  }

  const body = await request.json();
  const { name, description } = body;

  // Validate input
  const updateData: Record<string, unknown> = {};
  if (name !== undefined) {
    if (!name || name.trim() === '') {
      return NextResponse.json({ error: 'Group name cannot be empty' }, { status: 400 });
    }
    updateData.name = name.trim();
  }

  if (description !== undefined) {
    updateData.description = description?.trim() || null;
  }

  // Update the group
  const { error } = await supabase.from('groups').update(updateData).eq('id', groupId);

  if (error) {
    throw new Error(error.message);
  }

  // Fetch the complete group with related data
  const { data: completeGroup, error: fetchError } = await supabase
    .from('groups')
    .select(
      `
      *,
      creator:users(name, email),
      members:group_members(
        id,
        user_id,
        name,
        email,
        joined_at
      )
    `
    )
    .eq('id', groupId)
    .single();

  if (fetchError) {
    throw new Error(fetchError.message);
  }

  return NextResponse.json(completeGroup);
};

export const PUT = withGroupAccess(updateGroupHandler);

// DELETE /api/groups/[id] - Delete a group
const deleteGroupHandler = async (request: NextRequest, groupId: string, group: any) => {
  // Check if user is the creator
  const canManage = await canManageGroup(groupId, group.creator_id);
  if (!canManage) {
    return NextResponse.json({ error: 'Only group creator can delete group' }, { status: 403 });
  }

  // Delete the group (this will cascade to related tables due to foreign key constraints)
  const { error } = await supabase.from('groups').delete().eq('id', groupId);

  if (error) {
    throw new Error(error.message);
  }

  return NextResponse.json({ message: 'Group deleted successfully' });
};

export const DELETE = withGroupAccess(deleteGroupHandler);
