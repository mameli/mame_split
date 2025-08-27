'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';
import { Balance } from '@/types';

interface BalanceDisplayProps {
  balances: Balance[];
  groupName?: string;
}

export function BalanceDisplay({ balances, groupName }: BalanceDisplayProps) {
  const totalBalance = balances.reduce((sum, balance) => sum + balance.amount, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  const getBalanceStatus = (amount: number) => {
    if (amount === 0) return { text: 'Settled', className: 'text-muted-foreground' };
    if (amount > 0) return { text: `Owes ${formatCurrency(amount)}`, className: 'text-orange-600' };
    return { text: `Is owed ${formatCurrency(Math.abs(amount))}`, className: 'text-green-600' };
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">
          {groupName ? `Balances - ${groupName}` : 'Balances'}
        </CardTitle>
        <CardDescription>Track who owes what and to whom</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Total Balance */}
        <div className="border-t pt-3">
          <div className="flex items-center justify-between">
            <span className="font-medium">Total Group Balance:</span>
            <span
              className={`font-bold ${totalBalance === 0 ? 'text-muted-foreground' : totalBalance > 0 ? 'text-orange-600' : 'text-green-600'}`}
            >
              {formatCurrency(totalBalance)}
            </span>
          </div>
        </div>

        {/* Individual Balances */}
        <div className="space-y-2">
          {balances.map(balance => {
            const status = getBalanceStatus(balance.amount);
            return (
              <div
                key={balance.user_id}
                className="bg-muted/50 flex items-center justify-between rounded-lg p-2"
              >
                <span className="font-medium">User {balance.user_id.slice(0, 8)}...</span>
                <span className={`font-medium ${status.className}`}>{status.text}</span>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {balances.length === 0 && (
          <div className="text-muted-foreground py-6 text-center">
            No expenses recorded yet. Add expenses to see balances.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
