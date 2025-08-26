'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { ExpenseForm } from '@/components/forms/expense-form'
import { GroupBalances } from '@/components/group-balances'
import { Settlements } from '@/components/settlements'
import { RecurringRuleForm } from '@/components/recurring-rule-form'
import { RecurringRulesList } from '@/components/recurring-rules-list'

interface Group {
  id: string
  name: string
}

interface Expense {
  id: string
  description: string
  amount: number
  currency: string
  created_at: string
  payer: {
    id: string
    email: string
  }
}

interface GroupBalance {
  user_id: string
  balance: number
  user_email: string
}

export default function GroupDetailPage({ params }: { params: { id: string } }) {
  const [group, setGroup] = useState<Group | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [balances, setBalances] = useState<GroupBalance[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchGroupData()
  }, [params.id])

  const fetchGroupData = async () => {
    try {
      // Fetch group details
      const { data: groupData, error: groupError } = await supabase
        .from('groups')
        .select('id, name')
        .eq('id', params.id)
        .single()

      if (groupError) throw groupError

      setGroup(groupData || null)

      // Fetch expenses
      const { data: expensesData, error: expensesError } = await supabase
        .from('expenses')
        .select(`
          id,
          description,
          amount,
          currency,
          created_at,
          payer:users(email)
        `)
        .eq('group_id', params.id)
        .order('created_at', { ascending: false })

      if (expensesError) throw expensesError

      setExpenses(expensesData || [])

      // Fetch balances
      const { data: balancesData, error: balancesError } = await supabase
        .from('group_balances')
        .select('user_id, balance, users(email)')
        .eq('group_id', params.id)
        .order('balance', { ascending: false })

      if (balancesError) throw balancesError

      setBalances(balancesData || [])
    } catch (error) {
      console.error('Error fetching group data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto">
          <p className="text-muted-foreground">Loading group data...</p>
        </div>
      </div>
    )
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto">
          <p className="text-muted-foreground">Group not found.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-6">{group.name}</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-card rounded-lg shadow p-6 mb-6">
              <ExpenseForm groupId={params.id} />
            </div>
            
            <div className="bg-card rounded-lg shadow p-6 mb-6">
              <RecurringRuleForm groupId={params.id} />
            </div>
            
            <div className="bg-card rounded-lg shadow p-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Expenses</h2>
              </div>
              {expenses.length > 0 ? (
                <div className="space-y-3">
                  {expenses.map((expense) => (
                    <div key={expense.id} className="border-b pb-3 last:border-0 last:pb-0">
                      <div className="flex justify-between">
                        <span className="font-medium">{expense.description}</span>
                        <span className="font-medium">{expense.amount} {expense.currency}</span>
                      </div>
                      <div className="flex justify-between text-sm text-muted-foreground mt-1">
                        <span>Paid by {expense.payer?.email || 'Unknown'}</span>
                        <span>{new Date(expense.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No expenses yet.</p>
              )}
            </div>
          </div>
          <div>
            <div className="bg-card rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Balances</h2>
              <GroupBalances groupId={params.id} />
            </div>
            <div className="bg-card rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Recurring Expenses</h2>
              <RecurringRulesList groupId={params.id} />
            </div>
            
            <div className="bg-card rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Settlements</h2>
              <Settlements groupId={params.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}