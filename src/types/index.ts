// Type definitions for the Mame Split application

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  creator_id: string;
  created_at: string;
}

export interface GroupMember {
  id: string;
  name: string;
  email: string;
  group_id: string;
  joined_at: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  paid_by_id: string;
  group_id: string;
  date: string;
}

export interface ExpenseSplit {
  id: string;
  expense_id: string;
  member_id: string;
  amount: number;
}

export interface Balance {
  user_id: string;
  amount: number; // positive = owes money, negative = is owed money
}
