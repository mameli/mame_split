// Enhanced TypeScript data models with validation and utility functions

import { z } from 'zod';

// Base Zod schemas for validation
const UserSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  email: z.string().email('Invalid email address'),
});

const GroupSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Group name is required').max(100, 'Group name is too long'),
  description: z.string().max(500, 'Description is too long').optional(),
  creator_id: z.string(),
  created_at: z.string().datetime(),
});

const GroupMemberSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  email: z.string().email('Invalid email address'),
  group_id: z.string(),
  joined_at: z.string().datetime(),
});

const ExpenseSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  amount: z.number().positive('Amount must be positive'),
  paid_by_id: z.string(),
  group_id: z.string(),
  date: z.string().datetime(),
});

const ExpenseSplitSchema = z.object({
  id: z.string(),
  expense_id: z.string(),
  member_id: z.string(),
  amount: z.number().min(0, 'Split amount cannot be negative'),
});

// Type definitions using Zod inference
export type User = z.infer<typeof UserSchema>;
export type Group = z.infer<typeof GroupSchema>;
export type GroupMember = z.infer<typeof GroupMemberSchema>;
export type Expense = z.infer<typeof ExpenseSchema>;
export type ExpenseSplit = z.infer<typeof ExpenseSplitSchema>;

// Validation functions
export const validateUser = (data: unknown): User => {
  return UserSchema.parse(data);
};

export const validateGroup = (data: unknown): Group => {
  return GroupSchema.parse(data);
};

export const validateGroupMember = (data: unknown): GroupMember => {
  return GroupMemberSchema.parse(data);
};

export const validateExpense = (data: unknown): Expense => {
  return ExpenseSchema.parse(data);
};

export const validateExpenseSplit = (data: unknown): ExpenseSplit => {
  return ExpenseSplitSchema.parse(data);
};

// Form data schemas for React Hook Form
export const CreateGroupFormSchema = z.object({
  name: z.string().min(1, 'Group name is required').max(100, 'Group name is too long'),
  description: z.string().max(500, 'Description is too long').optional(),
});

export const CreateExpenseFormSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  amount: z
    .string()
    .refine(
      val => !isNaN(parseFloat(val)) && parseFloat(val) > 0,
      'Amount must be a positive number'
    ),
  date: z.string().datetime(),
  split_type: z.enum(['equal', 'custom']).default('equal'),
  custom_splits: z
    .array(
      z.object({
        member_id: z.string(),
        amount: z.number().min(0),
      })
    )
    .optional(),
});

export const AddMemberFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  email: z.string().email('Invalid email address'),
});

export type CreateGroupFormData = z.infer<typeof CreateGroupFormSchema>;
export type CreateExpenseFormData = z.infer<typeof CreateExpenseFormSchema>;
export type AddMemberFormData = z.infer<typeof AddMemberFormSchema>;

// Utility functions
export const formatCurrency = (amount: number, currency = 'EUR'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Balance calculation utilities
export interface Balance {
  user_id: string;
  amount: number;
}

export interface GroupBalance {
  group_id: string;
  balances: Balance[];
  totalBalance: number;
}

export function calculateGroupBalances(expenses: Expense[], members: GroupMember[]): GroupBalance {
  const userBalances = new Map<string, number>();

  // Initialize all members with 0 balance
  members.forEach(member => {
    userBalances.set(member.id, 0);
  });

  // Calculate expenses
  expenses.forEach(expense => {
    const totalAmount = expense.amount;
    const paidBy = expense.paid_by_id;
    const memberCount = members.length;

    if (memberCount === 0) return;

    // Calculate equal share
    const sharePerPerson = totalAmount / memberCount;

    // The person who paid gets credited the full amount
    userBalances.set(paidBy, (userBalances.get(paidBy) || 0) + totalAmount);

    // All other members get debited their share
    members.forEach(member => {
      if (member.id !== paidBy) {
        userBalances.set(member.id, (userBalances.get(member.id) || 0) - sharePerPerson);
      }
    });
  });

  const balances = Array.from(userBalances.entries())
    .filter(([_, amount]) => amount !== 0) // Only show users with non-zero balances
    .map(([user_id, amount]) => ({ user_id, amount }));

  const totalBalance = balances.reduce((sum, balance) => sum + balance.amount, 0);

  return {
    group_id: expenses[0]?.group_id || '',
    balances,
    totalBalance,
  };
}

export function getUserBalanceStatus(amount: number): {
  text: string;
  className: string;
  type: 'settled' | 'owes' | 'owed';
} {
  if (amount === 0) {
    return {
      text: 'Settled',
      className: 'text-muted-foreground',
      type: 'settled',
    };
  }
  if (amount > 0) {
    return {
      text: `Owes ${formatCurrency(amount)}`,
      className: 'text-orange-600',
      type: 'owes',
    };
  }
  return {
    text: `Is owed ${formatCurrency(Math.abs(amount))}`,
    className: 'text-green-600',
    type: 'owed',
  };
}

// Expense split utilities
export function calculateEqualSplit(totalAmount: number, memberCount: number): number {
  if (memberCount <= 0) return 0;
  return totalAmount / memberCount;
}

export function calculateCustomSplit(
  totalAmount: number,
  customSplits: Array<{ member_id: string; amount: number }>
): { member_id: string; amount: number }[] {
  const totalCustom = customSplits.reduce((sum, split) => sum + split.amount, 0);

  if (Math.abs(totalCustom - totalAmount) > 0.01) {
    throw new Error('Custom split amounts must equal the total expense amount');
  }

  return customSplits;
}

// ID generation utilities
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function generateShortId(length = 8): string {
  return Math.random().toString(36).substr(2, length);
}

// Search and filter utilities
export function filterGroupsBySearch(groups: Group[], searchTerm: string): Group[] {
  if (!searchTerm) return groups;

  const term = searchTerm.toLowerCase();
  return groups.filter(
    group =>
      group.name.toLowerCase().includes(term) || group.description?.toLowerCase().includes(term)
  );
}

export function filterExpensesBySearch(expenses: Expense[], searchTerm: string): Expense[] {
  if (!searchTerm) return expenses;

  const term = searchTerm.toLowerCase();
  return expenses.filter(expense => expense.title.toLowerCase().includes(term));
}

export function filterExpensesByDateRange(
  expenses: Expense[],
  startDate: string,
  endDate: string
): Expense[] {
  if (!startDate || !endDate) return expenses;

  const start = new Date(startDate);
  const end = new Date(endDate);

  return expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate >= start && expenseDate <= end;
  });
}
