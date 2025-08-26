import { describe, it, expect } from 'vitest'

// Mock settlement calculation function
function calculateSettlements(balances: { userId: string; amount: number }[]): { from: string; to: string; amount: number }[] {
  // Create a copy of balances to work with
  const balanceMap = new Map<string, number>()
  balances.forEach(b => balanceMap.set(b.userId, b.amount))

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
  const settlements: { from: string; to: string; amount: number }[] = []
  let creditorIndex = 0
  let debtorIndex = 0

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex]
    const debtor = debtors[debtorIndex]
    
    const amount = Math.min(creditor.amount, debtor.amount)
    
    settlements.push({
      from: debtor.userId,
      to: creditor.userId,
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
  
  return settlements
}

describe('Settlements calculation', () => {
  it('should calculate correct settlements for simple case', () => {
    const balances = [
      { userId: 'A', amount: 20 },
      { userId: 'B', amount: -10 },
      { userId: 'C', amount: -10 }
    ]
    
    const settlements = calculateSettlements(balances)
    
    expect(settlements).toHaveLength(2)
    expect(settlements).toEqual([
      { from: 'B', to: 'A', amount: 10 },
      { from: 'C', to: 'A', amount: 10 }
    ])
  })

  it('should handle complex settlements correctly', () => {
    const balances = [
      { userId: 'A', amount: 30 },
      { userId: 'B', amount: -15 },
      { userId: 'C', amount: -10 },
      { userId: 'D', amount: -5 }
    ]
    
    const settlements = calculateSettlements(balances)
    
    expect(settlements).toHaveLength(3)
    expect(settlements).toEqual([
      { from: 'B', to: 'A', amount: 15 },
      { from: 'C', to: 'A', amount: 10 },
      { from: 'D', to: 'A', amount: 5 }
    ])
  })

  it('should handle zero balances correctly', () => {
    const balances = [
      { userId: 'A', amount: 0 },
      { userId: 'B', amount: 0 }
    ]
    
    const settlements = calculateSettlements(balances)
    
    expect(settlements).toHaveLength(0)
  })
})