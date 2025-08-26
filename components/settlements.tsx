'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

interface GroupBalance {
  user_id: string
  user_email: string
  balance: number
}

interface Settlement {
  from_user_id: string
  from_user_email: string
  to_user_id: string
  to_user_email: string
  amount: number
}

export function Settlements({ groupId }: { groupId: string }) {
  const [balances, setBalances] = useState<GroupBalance[]>([])
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isApplying, setIsApplying] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchBalances()
  }, [groupId])

  const fetchBalances = async () => {
    try {
      const { data, error } = await supabase
        .from('group_balances')
        .select('user_id, balance, users(email)')
        .eq('group_id', groupId)
        .order('balance', { ascending: false })

      if (error) throw error

      const balancesData = (data as any[]).map((item: any) => ({
        user_id: item.user_id,
        user_email: item.users?.email || 'Unknown',
        balance: item.balance
      }))

      setBalances(balancesData)
      calculateSettlements(balancesData)
    } catch (error) {
      console.error('Error fetching balances:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const calculateSettlements = (balances: GroupBalance[]) => {
    // Create a copy of balances to work with
    const balanceMap = new Map<string, number>()
    const emailMap = new Map<string, string>()
    
    balances.forEach(b => {
      balanceMap.set(b.user_id, b.balance)
      emailMap.set(b.user_id, b.user_email)
    })

    // Create list of creditors and debtors
    const creditors: { userId: string; amount: number }[] = []
    const debtors: { userId: string; amount: number }[] = []

    balanceMap.forEach((balance, userId) => {
      if (balance > 0.01) {
        creditors.push({ userId, amount: balance })
      } else if (balance < -0.01) {
        debtors.push({ userId, amount: -balance })
      }
    })

    // Calculate settlements using greedy algorithm
    const calculatedSettlements: Settlement[] = []
    let creditorIndex = 0
    let debtorIndex = 0

    while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
      const creditor = creditors[creditorIndex]
      const debtor = debtors[debtorIndex]
      
      const amount = Math.min(creditor.amount, debtor.amount)
      
      calculatedSettlements.push({
        from_user_id: debtor.userId,
        from_user_email: emailMap.get(debtor.userId) || 'Unknown',
        to_user_id: creditor.userId,
        to_user_email: emailMap.get(creditor.userId) || 'Unknown',
        amount: parseFloat(amount.toFixed(2))
      })
      
      creditor.amount -= amount
      debtor.amount -= amount
      
      if (creditor.amount < 0.01) {
        creditorIndex++
      }
      
      if (debtor.amount < 0.01) {
        debtorIndex++
      }
    }
    
    setSettlements(calculatedSettlements)
  }

  const handleApplySettlements = async () => {
    setIsApplying(true)
    
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not found')

      // Create settlements in database
      const settlementData = settlements.map(settlement => ({
        group_id: groupId,
        from_user: settlement.from_user_id,
        to_user: settlement.to_user_id,
        amount: settlement.amount,
        currency: 'EUR'
      }))

      const { error } = await supabase
        .from('settlements')
        .insert(settlementData)

      if (error) throw error

      // Refresh balances
      fetchBalances()
    } catch (error) {
      console.error('Error applying settlements:', error)
      alert('Failed to apply settlements')
    } finally {
      setIsApplying(false)
    }
  }

  if (isLoading) {
    return <div className="text-muted-foreground">Loading settlements...</div>
  }

  return (
    <div className="space-y-4">
      {settlements.length > 0 ? (
        <>
          <div className="space-y-2">
            {settlements.map((settlement, index) => (
              <div key={index} className="flex justify-between items-center">
                <span>{settlement.from_user_email} owes {settlement.to_user_email}</span>
                <span>{settlement.amount.toFixed(2)} EUR</span>
              </div>
            ))}
          </div>
          <button
            onClick={handleApplySettlements}
            disabled={isApplying}
            className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
          >
            {isApplying ? 'Applying...' : 'Apply Settlements'}
          </button>
        </>
      ) : (
        <p className="text-muted-foreground">No settlements needed.</p>
      )}
    </div>
  )
}