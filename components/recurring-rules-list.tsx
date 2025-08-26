'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

interface RecurringRule {
  id: string
  description: string
  amount: number
  currency: string
  frequency: 'daily' | 'weekly' | 'monthly'
  next_run: string
  last_run: string | null
}

export function RecurringRulesList({ groupId }: { groupId: string }) {
  const [rules, setRules] = useState<RecurringRule[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchRecurringRules()
  }, [groupId])

  const fetchRecurringRules = async () => {
    try {
      const { data, error } = await supabase
        .from('recurring_rules')
        .select('id, description, amount, currency, frequency, next_run, last_run')
        .eq('group_id', groupId)
        .order('created_at', { ascending: false })

      if (error) throw error

      setRules(data as RecurringRule[])
    } catch (error) {
      console.error('Error fetching recurring rules:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <div className="text-muted-foreground">Loading recurring rules...</div>
  }

  return (
    <div className="space-y-2">
      {rules.length > 0 ? (
        rules.map((rule) => (
          <div key={rule.id} className="border-b pb-3 last:border-0 last:pb-0">
            <div className="flex justify-between">
              <span className="font-medium">{rule.description}</span>
              <span className="font-medium">{rule.amount.toFixed(2)} {rule.currency}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground mt-1">
              <span>{rule.frequency.charAt(0).toUpperCase() + rule.frequency.slice(1)}</span>
              <span>Next: {new Date(rule.next_run).toLocaleDateString()}</span>
            </div>
            {rule.last_run && (
              <div className="text-xs text-muted-foreground mt-1">
                Last run: {new Date(rule.last_run).toLocaleDateString()}
              </div>
            )}
          </div>
        ))
      ) : (
        <p className="text-muted-foreground">No recurring expenses set up yet.</p>
      )}
    </div>
  )
}