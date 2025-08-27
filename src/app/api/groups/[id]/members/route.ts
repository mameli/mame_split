import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { validateGroupMember } from '@/models';
import { authHelpers } from '@/lib/supabase';

// POST /api/groups/[id]/members - Add a member to a group
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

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
      return NextResponse.json({ error: 'Only group creator can add members' }, { status: 403 });
    }

    const body = await request.json();
    const { name, email } = body;

    // Validate input
    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 });
    }

    if (!email.includes('@')) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    // Check if user already exists in the database
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    let userId: string;
    if (existingUser) {
      userId = existingUser.id;
    } else {
      // Create a new user (in a real app, you'd want to handle this differently)
      const { data: newUser, error: userError } = await supabase.auth.admin.createUser({
        email,
        password: Math.random().toString(36).slice(-8), // Random password
        email_confirm: true,
        user_metadata: { name },
      });

      if (userError || !newUser) {
        throw new Error('Failed to create user');
      }

      userId = newUser.user.id;
    }

    // Check if user is already a member of the group
    const { data: existingMember } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', id)
      .eq('user_id', userId)
      .single();

    if (existingMember) {
      return NextResponse.json(
        { error: 'User is already a member of this group' },
        { status: 400 }
      );
    }

    // Add the member to the group
    const memberData = validateGroupMember({
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim(),
      group_id: id,
      joined_at: new Date().toISOString(),
    });

    const { data: newMember, error } = await supabase
      .from('group_members')
      .insert([memberData])
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    // Fetch the complete member data
    const { data: completeMember, error: fetchError } = await supabase
      .from('group_members')
      .select(
        `
        *,
        user:users(name, email)
      `
      )
      .eq('id', newMember.id)
      .single();

    if (fetchError) {
      throw new Error(fetchError.message);
    }

    return NextResponse.json(completeMember, { status: 201 });
  } catch (error) {
    console.error('Error adding member:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to add member',
      },
      { status: 500 }
    );
  }
}

// DELETE /api/groups/[id]/members/[userId] - Remove a member from a group
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; userId: string } }
) {
  try {
    const { id, userId } = params;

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
