import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { validateExpense } from '@/models';
import { authHelpers } from '@/lib/supabase';

// GET /api/expenses/[id] - Fetch a specific expense
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    // Get current user
    const user = await authHelpers.getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the expense with related data
    const { data: expense, error } = await supabase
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

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
      }
      throw new Error(error.message);
    }

    // Check if user has access to the expense's group
    const { data: groupMember } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', expense.group_id)
      .eq('user_id', user.id)
      .single();

    if (!groupMember) {
      return NextResponse.json({ error: 'Access denied to this expense' }, { status: 403 });
    }

    return NextResponse.json(expense);
  } catch (error) {
    console.error('Error fetching expense:', error);
    return NextResponse.json({ error: 'Failed to fetch expense' }, { status: 500 });
  }
}

// PUT /api/expenses/[id] - Update an expense
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    // Get current user
    const user = await authHelpers.getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the existing expense
    const { data: existingExpense } = await supabase
      .from('expenses')
      .select('group_id, paid_by_id')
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
    const { title, amount, date, description } = body;

    const updateData: any = {};

    // Validate and update title
    if (title !== undefined) {
      if (!title || title.trim() === '') {
        return NextResponse.json({ error: 'Title cannot be empty' }, { status: 400 });
      }
      updateData.title = title.trim();
    }

    // Validate and update amount
    if (amount !== undefined) {
      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return NextResponse.json({ error: 'Amount must be a positive number' }, { status: 400 });
      }
      updateData.amount = parsedAmount;
    }

    // Validate and update date
    if (date !== undefined) {
      if (!date || isNaN(new Date(date).getTime())) {
        return NextResponse.json({ error: 'Invalid date' }, { status: 400 });
      }
      updateData.date = new Date(date).toISOString();
    }

    // Update description (optional)
    if (description !== undefined) {
      updateData.description = description?.trim() || null;
    }

    // Update the expense
    const { data: updatedExpense, error } = await supabase
      .from('expenses')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    // Fetch the complete expense with related data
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
    console.error('Error updating expense:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to update expense',
      },
      { status: 500 }
    );
  }
}

// DELETE /api/expenses/[id] - Delete an expense
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    // Get current user
    const user = await authHelpers.getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the existing expense
    const { data: existingExpense } = await supabase
      .from('expenses')
      .select('group_id, paid_by_id')
      .eq('id', id)
      .single();

    if (!existingExpense) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
    }

    // Check if user has permission to delete this expense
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

    // Delete the expense (this will cascade to expense_splits due to foreign key constraints)
    const { error } = await supabase.from('expenses').delete().eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('Error deleting expense:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to delete expense',
      },
      { status: 500 }
    );
  }
}
