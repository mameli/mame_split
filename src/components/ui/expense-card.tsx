'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { Expense } from '@/types';

interface ExpenseCardProps {
  expense: Expense;
  onEdit?: (expense: Expense) => void;
  onDelete?: (expenseId: string) => void;
}

export function ExpenseCard({ expense, onEdit, onDelete }: ExpenseCardProps) {
  const formattedAmount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'EUR',
  }).format(expense.amount);

  const formattedDate = new Date(expense.date).toLocaleDateString();

  return (
    <Card className="w-full transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{expense.title}</CardTitle>
            <CardDescription className="mt-1">
              {formattedAmount} • {formattedDate}
            </CardDescription>
          </div>
          <div className="ml-2 flex gap-2">
            {onEdit && (
              <Button variant="outline" size="sm" onClick={() => onEdit(expense)}>
                Edit
              </Button>
            )}
            {onDelete && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(expense.id)}
                className="text-destructive hover:text-destructive"
              >
                Delete
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="text-muted-foreground flex justify-between text-sm">
          <span>Paid by: {expense.paid_by_id}</span>
          <span>Group: {expense.group_id}</span>
        </div>
      </CardContent>
    </Card>
  );
}
