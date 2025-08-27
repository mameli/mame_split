import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { authHelpers } from '@/lib/supabase';

// PUT /api/expenses/[id]/splits - Update expense splits (for custom splits)
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    // Get current user
    const user = await authHelpers.getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the existing expense
    const { data: existingExpense } = await supabase
      .from('expenses')
      .select('group_id, paid_by_id, amount')
      .eq('id', id)
      .single();

    if (!existingExpense) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
    }

    // Check if user has permission to update this expense
    // Only allow if user is the one who paid for it or is the group creator
    const { data: groupMember } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', existingExpense.group_id)
      .eq('user_id', user.id)
      .single();

    if (!groupMember && existingExpense.paid_by_id !== user.id) {
      return NextResponse.json({ error: 'Access denied to this expense' }, { status: 403 });
    }

    const body = await request.json();
    const { splits } = body;

    if (!splits || !Array.isArray(splits)) {
      return NextResponse.json({ error: 'Splits must be an array' }, { status: 400 });
    }

    // Get all group members
    const { data: groupMembers } = await supabase
      .from('group_members')
      .select('user_id')
      .eq('group_id', existingExpense.group_id);

    if (!groupMembers || groupMembers.length === 0) {
      throw new Error('No members found in group');
    }

    // Validate splits
    let totalSplitAmount = 0;
    const validMemberIds = groupMembers.map(m => m.user_id);

    for (const split of splits) {
      if (!split.member_id || !split.amount) {
        return NextResponse.json(
          { error: 'Each split must have member_id and amount' },
          { status: 400 }
        );
      }

      if (!validMemberIds.includes(split.member_id)) {
        return NextResponse.json(
          { error: `Invalid member ID: ${split.member_id}` },
          { status: 400 }
        );
      }

      totalSplitAmount += split.amount;
    }

    // Verify splits add up to the expense amount
    if (Math.abs(totalSplitAmount - existingExpense.amount) > 0.01) {
      return NextResponse.json(
        {
          error: `Split amounts must equal the expense amount (${existingExpense.amount})`,
        },
        { status: 400 }
      );
    }

    // Delete existing splits
    const { error: deleteError } = await supabase
      .from('expense_splits')
      .delete()
      .eq('expense_id', id);

    if (deleteError) {
      throw new Error('Failed to delete existing splits');
    }

    // Create new splits
    const splitsToInsert = splits.map(split => ({
      id: crypto.randomUUID(),
      expense_id: id,
      member_id: split.member_id,
      amount: split.amount,
      is_equal_split: false,
    }));

    const { error: insertError } = await supabase.from('expense_splits').insert(splitsToInsert);

    if (insertError) {
      throw new Error('Failed to create new splits');
    }

    // Fetch the complete expense with updated splits
    const { data: completeExpense, error: fetchError } = await supabase
      .from('expenses')
      .select(
        `
        *,
        paid_by:users(name, email),
        group:groups(name),
        splits:expense_splits(
          id,
          member_id,
          amount,
          member:users(name, email)
        )
      `
      )
      .eq('id', id)
      .single();

    if (fetchError) {
      throw new Error(fetchError.message);
    }

    return NextResponse.json(completeExpense);
  } catch (error) {
    console.error('Error updating expense splits:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to update expense splits',
      },
      { status: 500 }
    );
  }
}
