'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useExpenseStore } from '@/stores';
import { formatCurrency, formatDate } from '@/models';
import { Plus, Edit, Trash2, Users } from 'lucide-react';

interface ExpensesListProps {
  groupId: string;
  onCreateExpense: () => void;
  onEditExpense?: (expenseId: string) => void;
  onDeleteExpense?: (expenseId: string) => void;
}

export default function ExpensesList({ 
  groupId, 
  onCreateExpense, 
  onEditExpense,
  onDeleteExpense 
}: ExpensesListProps) {
  const { expenses, setExpenses } = useExpenseStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenses = useCallback(async () => {
    try {
      const response = await fetch(`/api/expenses?group_id=${groupId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch expenses');
      }
      const data = await response.json();
      setExpenses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [groupId, setExpenses]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const groupExpenses = expenses.filter(expense => expense.group_id === groupId);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading expenses...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-500 mb-2">Error: {error}</p>
          <Button onClick={fetchExpenses} variant="outline">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (groupExpenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="text-center">
          <h3 className="text-lg font-medium text-muted-foreground mb-2">No expenses yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Add your first expense to start tracking shared costs
          </p>
          <Button onClick={onCreateExpense} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Expense
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Expenses</h2>
        <Button onClick={onCreateExpense} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          New Expense
        </Button>
      </div>
      
      <div className="grid gap-4">
        {groupExpenses.map((expense) => (
          <Card key={expense.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{expense.title}</CardTitle>
                  {(expense as any).description && (
                    <CardDescription>{(expense as any).description}</CardDescription>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {onEditExpense && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEditExpense(expense.id)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                  {onDeleteExpense && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeleteExpense(expense.id)}
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-2xl font-bold text-primary">
                    {formatCurrency(expense.amount)}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>Split equally</span>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant="secondary">{formatDate(expense.date)}</Badge>
                  <p className="text-sm text-muted-foreground mt-1">
                    Paid by: {(expense as any).paid_by_name || 'Unknown'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}