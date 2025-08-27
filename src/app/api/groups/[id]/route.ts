import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { validateGroup } from '@/models';
import { authHelpers } from '@/lib/supabase';

// GET /api/groups/[id] - Fetch a specific group
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    // Get current user
    const user = await authHelpers.getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the group with related data
    const { data: group, error } = await supabase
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
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Group not found' }, { status: 404 });
      }
      throw new Error(error.message);
    }

    // Check if user is a member or creator
    const isMember =
      group.members?.some((member: any) => member.user_id === user.id) ||
      group.creator_id === user.id;

    if (!isMember) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json(group);
  } catch (error) {
    console.error('Error fetching group:', error);
    return NextResponse.json({ error: 'Failed to fetch group' }, { status: 500 });
  }
}

// PUT /api/groups/[id] - Update a group
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    // Get current user
    const user = await authHelpers.getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is the creator
    const { data: existingGroup } = await supabase
      .from('groups')
      .select('creator_id')
      .eq('id', id)
      .single();

    if (!existingGroup) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    if (existingGroup.creator_id !== user.id) {
      return NextResponse.json({ error: 'Only group creator can update group' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description } = body;

    // Validate input
    const updateData: any = {};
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
    const { data: updatedGroup, error } = await supabase
      .from('groups')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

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
      .eq('id', id)
      .single();

    if (fetchError) {
      throw new Error(fetchError.message);
    }

    return NextResponse.json(completeGroup);
  } catch (error) {
    console.error('Error updating group:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to update group',
      },
      { status: 500 }
    );
  }
}

// DELETE /api/groups/[id] - Delete a group
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    // Get current user
    const user = await authHelpers.getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is the creator
    const { data: existingGroup } = await supabase
      .from('groups')
      .select('creator_id')
      .eq('id', id)
      .single();

    if (!existingGroup) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    if (existingGroup.creator_id !== user.id) {
      return NextResponse.json({ error: 'Only group creator can delete group' }, { status: 403 });
    }

    // Delete the group (this will cascade to related tables due to foreign key constraints)
    const { error } = await supabase.from('groups').delete().eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ message: 'Group deleted successfully' });
  } catch (error) {
    console.error('Error deleting group:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to delete group',
      },
      { status: 500 }
    );
  }
}
