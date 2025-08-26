'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

interface GroupBalance {
  user_id: string
  user_email: string
  balance: number
}

export function GroupBalances({ groupId }: { groupId: string }) {
  const [balances, setBalances] = useState<GroupBalance[]>([])
  const [isLoading, setIsLoading] = useState(true)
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
    } catch (error) {
      console.error('Error fetching balances:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <div className="text-muted-foreground">Loading balances...</div>
  }

  return (
    <div className="space-y-2">
      {balances.map((balance) => (
        <div key={balance.user_id} className="flex justify-between items-center">
          <span>{balance.user_email}</span>
          <span className={balance.balance >= 0 ? 'text-green-500' : 'text-red-500'}>
            {balance.balance >= 0 ? '+' : ''}{balance.balance.toFixed(2)} EUR
          </span>
        </div>
      ))}
    </div>
  )
}