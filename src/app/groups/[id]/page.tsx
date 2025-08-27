'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useGroupStore, useExpenseStore } from '@/stores';
import { BalanceDisplay, BalanceSummary } from '@/components/ui/balance-display';
import ExpenseSplitDialog from '@/components/expenses/ExpenseSplitDialog';
import ExpensesList from '@/components/expenses/ExpensesList';
import MembersManagement from '@/components/groups/MembersManagement';
import { ArrowLeft, Users, Plus, Euro } from 'lucide-react';

export default function GroupDetailPage() {
  const params = useParams();
  const router = useRouter();
  const groupId = params.id as string;
  
  const { currentGroup, setCurrentGroup } = useGroupStore();
  const { expenses, setExpenses } = useExpenseStore();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateExpenseOpen, setIsCreateExpenseOpen] = useState(false);

  // Fetch group details
  const fetchGroup = useCallback(async () => {
    try {
      const response = await fetch(`/api/groups/${groupId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch group details');
      }
      const groupData = await response.json();
      setCurrentGroup(groupData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [groupId, setCurrentGroup]);

  // Fetch group expenses
  const fetchExpenses = useCallback(async () => {
    try {
      const response = await fetch(`/api/expenses?groupId=${groupId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch expenses');
      }
      const expensesData = await response.json();
      setExpenses(expensesData);
    } catch (err) {
      console.error('Error fetching expenses:', err);
    }
  }, [groupId, setExpenses]);

  useEffect(() => {
    if (groupId) {
      fetchGroup();
      fetchExpenses();
    }
  }, [groupId, fetchGroup, fetchExpenses]);

  const handleBack = () => {
    router.push('/');
  };

  const handleAddExpense = () => {
    setIsCreateExpenseOpen(true);
  };

  const handleEditExpense = (expenseId: string) => {
    // TODO: Implement edit expense functionality
    console.log('Edit expense:', expenseId);
  };

  const handleDeleteExpense = (expenseId: string) => {
    // TODO: Implement delete expense functionality
    console.log('Delete expense:', expenseId);
  };

  const handleCreateExpense = async (data: any) => {
    try {
      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create expense');
      }

      const newExpense = await response.json();
      setExpenses([...expenses, newExpense]);
    } catch (error) {
      console.error('Error creating expense:', error);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-sm text-muted-foreground">Loading group details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-500 mb-2">Error: {error}</p>
            <Button onClick={handleBack} variant="outline">
              Back to Groups
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentGroup) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Group not found</p>
          <Button onClick={handleBack}>Back to Groups</Button>
        </div>
      </div>
    );
  }

  const groupExpenses = expenses.filter(expense => expense.group_id === groupId);

  // Calculate balances (simplified for now)
  const balances = groupExpenses.map(expense => ({
    user_id: expense.paid_by_id,
    amount: expense.amount / 2, // Simplified: assume 2 people
  }));

  const groupBalance = {
    group_id: groupId,
    balances,
    totalBalance: balances.reduce((sum, balance) => sum + balance.amount, 0),
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{currentGroup.name}</h1>
          {currentGroup.description && (
            <p className="text-muted-foreground">{currentGroup.description}</p>
          )}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ExpensesList
            groupId={groupId}
            onCreateExpense={handleAddExpense}
            onEditExpense={handleEditExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        </div>
        
        <div className="lg:col-span-1 space-y-6">
          <BalanceSummary
            balances={balances}
            currentUser="user-1" // TODO: Get from auth
          />
          
          <BalanceDisplay
            groupBalance={groupBalance}
            currentUser="user-1" // TODO: Get from auth
          />
          
          <MembersManagement groupId={groupId} />
        </div>
      </div>
      
      <ExpenseSplitDialog
        open={isCreateExpenseOpen}
        onOpenChange={setIsCreateExpenseOpen}
        groupId={groupId}
        members={[]} // TODO: Fetch members from API
        onSubmit={handleCreateExpense}
      />
    </div>
  );
}