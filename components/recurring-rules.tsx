'use client'

import React, { useState, useEffect } from 'react'

interface RecurringRule {
  id: string
  description: string
  amount: number
  frequency: 'daily' | 'weekly' | 'monthly'
  nextRun: string
}

export function RecurringRules({ groupId }: { groupId: string }) {
  const [rules, setRules] = useState<RecurringRule[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    // Fetch recurring rules
    // This would be implemented with your API
    const fetchRules = async () => {
      try {
        // Simulate API call
        setTimeout(() => {
          setRules([
            {
              id: '1',
              description: 'Rent',
              amount: 1200.00,
              frequency: 'monthly',
              nextRun: '2023-12-01T09:00:00Z'
            },
            {
              id: '2',
              description: 'Groceries',
              amount: 80.00,
              frequency: 'weekly',
              nextRun: '2023-11-22T09:00:00Z'
            },
          ])
          setIsLoading(false)
        }, 500)
      } catch (error) {
        console.error('Error fetching recurring rules:', error)
        setIsLoading(false)
      }
    }
    
    fetchRules()
  }, [groupId])
  
  if (isLoading) {
    return <div className="text-muted-foreground">Loading recurring rules...</div>
  }
  
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Recurring Expenses</h3>
      {rules.length > 0 ? (
        <div className="space-y-2">
          {rules.map((rule) => (
            <div key={rule.id} className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <div>
                <div className="font-medium">{rule.description}</div>
                <div className="text-sm text-muted-foreground">
                  {rule.frequency.charAt(0).toUpperCase() + rule.frequency.slice(1)}
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium">{rule.amount.toFixed(2)} EUR</div>
                <div className="text-sm text-muted-foreground">
                  Next: {new Date(rule.nextRun).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">No recurring expenses set up yet.</p>
      )}
    </div>
  )
}