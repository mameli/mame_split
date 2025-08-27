import { NextRequest, NextResponse } from 'next/server';

// Mock data - will be replaced with actual database operations
const mockExpenses = [
  {
    id: '1',
    title: 'Hotel booking',
    amount: 200.00,
    paid_by_id: 'user1',
    group_id: '1',
    date: new Date().toISOString(),
  },
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const groupId = searchParams.get('groupId');

    let expenses = mockExpenses;
    if (groupId) {
      expenses = mockExpenses.filter(expense => expense.group_id === groupId);
    }

    return NextResponse.json(expenses);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch expenses' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, amount, paid_by_id, group_id } = body;

    if (!title || !amount || !paid_by_id || !group_id) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const newExpense = {
      id: Date.now().toString(),
      title,
      amount: parseFloat(amount),
      paid_by_id,
      group_id,
      date: new Date().toISOString(),
    };

    mockExpenses.push(newExpense);
    return NextResponse.json(newExpense, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create expense' }, { status: 500 });
  }
}