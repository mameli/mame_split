'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useGroupStore, useExpenseStore } from '@/stores';
import { ArrowLeft, Users, Plus, Euro } from 'lucide-react';

export default function GroupDetailPage() {
  const params = useParams();
  const router = useRouter();
  const groupId = params.id as string;
  
  const { currentGroup, setCurrentGroup } = useGroupStore();
  const { expenses, setExpenses } = useExpenseStore();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    // Navigate to add expense form (will be implemented later)
    router.push(`/groups/${groupId}/expenses/new`);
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
  const totalExpenses = groupExpenses.reduce((sum, expense) => sum + expense.amount, 0);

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

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <Euro className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{totalExpenses.toFixed(2)}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
            <p className="text-xs text-muted-foreground">Will be implemented</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expenses</CardTitle>
            <Euro className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{groupExpenses.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex gap-4 mb-8">
        <Button onClick={handleAddExpense} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Expense
        </Button>
        <Button variant="outline" className="flex items-center gap-2">
          <Users className="h-4 w-4" />
          Manage Members
        </Button>
      </div>

      {/* Recent Expenses */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Expenses</CardTitle>
          <CardDescription>
            Latest expenses in this group
          </CardDescription>
        </CardHeader>
        <CardContent>
          {groupExpenses.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No expenses yet</p>
              <Button onClick={handleAddExpense}>
                Add your first expense
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {groupExpenses.slice(0, 5).map((expense) => (
                <div key={expense.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{expense.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {new Date(expense.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">€{expense.amount.toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground">
                      Paid by {expense.paid_by_id}
                    </p>
                  </div>
                </div>
              ))}
              {groupExpenses.length > 5 && (
                <div className="text-center pt-4 border-t">
                  <Button variant="outline" size="sm">
                    View all {groupExpenses.length} expenses
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}