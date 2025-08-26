'use client'

import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'

const recurringRuleFormSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  amount: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
    message: 'Amount must be a positive number',
  }),
  payerId: z.string().min(1, 'Payer is required'),
  frequency: z.enum(['daily', 'weekly', 'monthly']),
  weekday: z.number().min(0).max(6).optional(),
  dayOfMonth: z.number().min(-1).max(31).optional(),
  atTime: z.string().min(1, 'Time is required'),
  timezone: z.string().min(1, 'Timezone is required').default('Europe/Rome'),
  splitMode: z.enum(['equal', 'custom']),
  shares: z.array(z.object({
    userId: z.string(),
    share: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
      message: 'Share must be a non-negative number',
    }),
  })).optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
})

type RecurringRuleFormValues = z.infer<typeof recurringRuleFormSchema>

export function RecurringRuleForm({ groupId }: { groupId: string }) {
  const [isLoading, setIsLoading] = useState(false)
  
  const form = useForm<RecurringRuleFormValues>({
    resolver: zodResolver(recurringRuleFormSchema),
    defaultValues: {
      description: '',
      amount: '',
      payerId: '',
      frequency: 'monthly',
      atTime: '09:00:00',
      timezone: 'Europe/Rome',
      splitMode: 'equal',
      shares: [],
      startDate: new Date().toISOString().split('T')[0],
    },
  })
  
  async function onSubmit(data: RecurringRuleFormValues) {
    setIsLoading(true)
    
    try {
      // Validate that shares sum to amount for custom mode
      if (data.splitMode === 'custom' && data.shares) {
        const total = data.shares.reduce((sum, share) => sum + parseFloat(share.share), 0)
        const amount = parseFloat(data.amount)
        
        if (Math.abs(total - amount) > 0.01) {
          form.setError('shares', {
            message: `Shares must sum to ${amount}, but currently sum to ${total}`,
          })
          return
        }
      }
      
      // Submit the recurring rule
      // This would be implemented with your API
      console.log('Submitting recurring rule:', data)
      
      // Reset form
      form.reset()
    } catch (error) {
      console.error('Error submitting recurring rule:', error)
    } finally {
      setIsLoading(false)
    }
  }
  
  return (
    <div className="bg-card rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Add Recurring Expense</h2>
      {/* Form implementation would go here */}
      <p className="text-muted-foreground">Recurring rule form implementation pending...</p>
    </div>
  )
}