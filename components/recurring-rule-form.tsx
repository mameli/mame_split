'use client'

import React, { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface GroupMember {
  user_id: string
  user_email: string
}

export function RecurringRuleForm({ groupId }: { groupId: string }) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [payerId, setPayerId] = useState('')
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly')
  const [weekday, setWeekday] = useState<number>(1) // Monday
  const [dayOfMonth, setDayOfMonth] = useState<number>(1)
  const [atTime, setAtTime] = useState('09:00')
  const [timezone, setTimezone] = useState('Europe/Rome')
  const [splitMode, setSplitMode] = useState<'equal' | 'custom'>('equal')
  const [customShares, setCustomShares] = useState<Record<string, string>>({})
  const [members, setMembers] = useState<GroupMember[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  // Fetch group members when component mounts
  React.useEffect(() => {
    fetchGroupMembers()
  }, [groupId])

  const fetchGroupMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('group_members')
        .select('user_id, users(email)')
        .eq('group_id', groupId)

      if (error) throw error

      const membersData = (data as any[]).map((member: any) => ({
        user_id: member.user_id,
        user_email: member.users?.email || 'Unknown'
      }))

      setMembers(membersData)
      
      // Set first member as default payer
      if (membersData.length > 0 && !payerId) {
        setPayerId(membersData[0].user_id)
      }
    } catch (error) {
      console.error('Error fetching group members:', error)
    }
  }

  const handleCustomShareChange = (userId: string, value: string) => {
    setCustomShares({
      ...customShares,
      [userId]: value
    })
  }

  const calculateTotalCustomShares = (): number => {
    const shares: string[] = Object.values(customShares) as string[]
    let total = 0
    for (const share of shares) {
      const num = parseFloat(share)
      if (!isNaN(num)) {
        total += num
      }
    }
    return total
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Validate amount
      const amountNum = parseFloat(amount)
      if (isNaN(amountNum) || amountNum <= 0) {
        throw new Error('Please enter a valid amount')
      }

      // Validate description
      if (!description.trim()) {
        throw new Error('Please enter a description')
      }

      // Validate payer
      if (!payerId) {
        throw new Error('Please select a payer')
      }

      // Validate custom shares if in custom mode
      if (splitMode === 'custom') {
        const totalShares = calculateTotalCustomShares()
        if (Math.abs(totalShares - amountNum) > 0.01) {
          throw new Error(`Custom shares must sum to ${amountNum}, but currently sum to ${totalShares.toFixed(2)}`)
        }
      }

      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not found')

      // Prepare shares JSON for custom split
      let sharesJson = null
      if (splitMode === 'custom') {
        sharesJson = JSON.stringify(customShares)
      }

      // Create recurring rule
      const { error } = await supabase
        .from('recurring_rules')
        .insert({
          group_id: groupId,
          payer_id: payerId,
          description,
          amount: amountNum,
          currency: 'EUR',
          frequency,
          weekday: frequency === 'weekly' ? weekday : null,
          day_of_month: frequency === 'monthly' ? dayOfMonth : null,
          at_time: atTime,
          timezone,
          split_mode: splitMode,
          shares_json: sharesJson
        })

      if (error) throw error

      // Reset form
      setDescription('')
      setAmount('')
      setCustomShares({})
      setShowForm(false)

      // Refresh the page to show the new rule
      router.refresh()
    } catch (error: any) {
      console.error('Error creating recurring rule:', error)
      alert(error.message || 'Failed to create recurring rule')
    } finally {
      setIsLoading(false)
    }
  }

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
      >
        Add Recurring Expense
      </button>
    )
  }

  return (
    <div className="bg-card rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Add Recurring Expense</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-1">
            Description
          </label>
          <input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
            placeholder="Rent, groceries, etc."
            disabled={isLoading}
          />
        </div>

        <div>
          <label htmlFor="amount" className="block text-sm font-medium mb-1">
            Amount (EUR)
          </label>
          <input
            id="amount"
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
            placeholder="0.00"
            disabled={isLoading}
          />
        </div>

        <div>
          <label htmlFor="payer" className="block text-sm font-medium mb-1">
            Paid by
          </label>
          <select
            id="payer"
            value={payerId}
            onChange={(e) => setPayerId(e.target.value)}
            className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
            disabled={isLoading}
          >
            {members.map((member) => (
              <option key={member.user_id} value={member.user_id}>
                {member.user_email}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="frequency" className="block text-sm font-medium mb-1">
            Frequency
          </label>
          <select
            id="frequency"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as 'daily' | 'weekly' | 'monthly')}
            className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
            disabled={isLoading}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>

        {frequency === 'weekly' && (
          <div>
            <label htmlFor="weekday" className="block text-sm font-medium mb-1">
              Day of Week
            </label>
            <select
              id="weekday"
              value={weekday}
              onChange={(e) => setWeekday(parseInt(e.target.value))}
              className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
              disabled={isLoading}
            >
              <option value="0">Sunday</option>
              <option value="1">Monday</option>
              <option value="2">Tuesday</option>
              <option value="3">Wednesday</option>
              <option value="4">Thursday</option>
              <option value="5">Friday</option>
              <option value="6">Saturday</option>
            </select>
          </div>
        )}

        {frequency === 'monthly' && (
          <div>
            <label htmlFor="dayOfMonth" className="block text-sm font-medium mb-1">
              Day of Month
            </label>
            <input
              id="dayOfMonth"
              type="number"
              min="1"
              max="31"
              value={dayOfMonth}
              onChange={(e) => setDayOfMonth(parseInt(e.target.value))}
              className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
              disabled={isLoading}
            />
          </div>
        )}

        <div>
          <label htmlFor="atTime" className="block text-sm font-medium mb-1">
            Time
          </label>
          <input
            id="atTime"
            type="time"
            value={atTime}
            onChange={(e) => setAtTime(e.target.value)}
            className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
            disabled={isLoading}
          />
        </div>

        <div>
          <label htmlFor="timezone" className="block text-sm font-medium mb-1">
            Timezone
          </label>
          <select
            id="timezone"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
            disabled={isLoading}
          >
            <option value="Europe/Rome">Europe/Rome</option>
            <option value="America/New_York">America/New_York</option>
            <option value="Asia/Tokyo">Asia/Tokyo</option>
            <option value="UTC">UTC</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Split Mode
          </label>
          <div className="flex space-x-4">
            <label className="flex items-center">
              <input
                type="radio"
                checked={splitMode === 'equal'}
                onChange={() => setSplitMode('equal')}
                className="mr-2"
                disabled={isLoading}
              />
              Equal
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                checked={splitMode === 'custom'}
                onChange={() => setSplitMode('custom')}
                className="mr-2"
                disabled={isLoading}
              />
              Custom
            </label>
          </div>
        </div>

        {splitMode === 'custom' && (
          <div className="space-y-2">
            <label className="block text-sm font-medium mb-1">
              Custom Shares
            </label>
            {members.map((member) => (
              <div key={member.user_id} className="flex items-center justify-between">
                <span>{member.user_email}</span>
                <input
                  type="number"
                  step="0.01"
                  value={customShares[member.user_id] || ''}
                  onChange={(e) => handleCustomShareChange(member.user_id, e.target.value)}
                  className="w-24 px-2 py-1 border rounded-md bg-background text-foreground text-right"
                  placeholder="0.00"
                  disabled={isLoading}
                />
              </div>
            ))}
            <div className="flex justify-between font-medium">
              <span>Total:</span>
              <span>{calculateTotalCustomShares().toFixed(2)} EUR</span>
            </div>
            <div className={`text-sm ${Math.abs(calculateTotalCustomShares() - parseFloat(amount || '0')) > 0.01 ? 'text-red-500' : 'text-green-500'}`}>
              {Math.abs(calculateTotalCustomShares() - parseFloat(amount || '0')) > 0.01
                ? `Difference: ${(calculateTotalCustomShares() - parseFloat(amount || '0')).toFixed(2)} EUR`
                : 'Shares match amount'}
            </div>
          </div>
        )}

        <div className="flex justify-end space-x-2">
          <button
            type="button"
            onClick={() => setShowForm(false)}
            disabled={isLoading}
            className="px-4 py-2 border rounded-md text-foreground hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
          >
            {isLoading ? 'Adding...' : 'Add Recurring Expense'}
          </button>
        </div>
      </form>
    </div>
  )
}