'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';
import { Badge } from './badge';
import { formatCurrency } from '@/models';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface Balance {
  user_id: string;
  amount: number;
}

interface GroupBalance {
  group_id: string;
  balances: Balance[];
  totalBalance: number;
}

interface BalanceDisplayProps {
  groupBalance: GroupBalance;
  currentUser?: string;
}

function getBalanceStatus(amount: number) {
  if (amount === 0) {
    return {
      text: 'Settled',
      className: 'text-muted-foreground',
      icon: Minus,
      type: 'settled' as const,
    };
  }
  if (amount > 0) {
    return {
      text: `Owes ${formatCurrency(amount)}`,
      className: 'text-orange-600',
      icon: TrendingUp,
      type: 'owes' as const,
    };
  }
  return {
    text: `Is owed ${formatCurrency(Math.abs(amount))}`,
    className: 'text-green-600',
    icon: TrendingDown,
    type: 'owed' as const,
  };
}

export function BalanceDisplay({ groupBalance, currentUser }: BalanceDisplayProps) {
  const { balances, totalBalance } = groupBalance;

  const sortedBalances = [...balances].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Group Balance</span>
          <Badge variant={totalBalance === 0 ? 'default' : 'secondary'}>
            {totalBalance === 0 ? 'Balanced' : 'Unbalanced'}
          </Badge>
        </CardTitle>
        <CardDescription>
          Current financial status of all group members
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedBalances.map((balance) => {
            const status = getBalanceStatus(balance.amount);
            const Icon = status.icon;
            const isCurrentUser = currentUser === balance.user_id;
            
            return (
              <div
                key={balance.user_id}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  isCurrentUser ? 'bg-primary/5 border-primary/20' : 'bg-muted/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${
                    status.type === 'settled' ? 'bg-muted' :
                    status.type === 'owes' ? 'bg-orange-100 text-orange-600' :
                    'bg-green-100 text-green-600'
                  }`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-medium">
                      Member {balance.user_id.slice(-4)}
                      {isCurrentUser && (
                        <span className="ml-2 text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">
                          You
                        </span>
                      )}
                    </p>
                    <p className={`text-sm ${status.className}`}>
                      {status.text}
                    </p>
                  </div>
                </div>
                <div className={`text-right font-medium ${status.className}`}>
                  {formatCurrency(Math.abs(balance.amount))}
                </div>
              </div>
            );
          })}
          
          {balances.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p>No balance information available</p>
              <p className="text-sm mt-1">Add expenses to see balance calculations</p>
            </div>
          )}
        </div>
        
        <div className="mt-6 pt-4 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Total Balance:</span>
            <span className={`font-medium ${totalBalance === 0 ? 'text-muted-foreground' : 'text-destructive'}`}>
              {totalBalance === 0 ? 'Balanced' : formatCurrency(totalBalance)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Summary balance component for quick overview
interface BalanceSummaryProps {
  balances: Balance[];
  currentUser?: string;
}

export function BalanceSummary({ balances, currentUser }: BalanceSummaryProps) {
  const userBalance = balances.find(b => b.user_id === currentUser);
  const status = userBalance ? getBalanceStatus(userBalance.amount) : null;

  if (!status) {
    return (
      <div className="text-center py-4 text-muted-foreground">
        No balance information
      </div>
    );
  }

  const Icon = status.icon;

  return (
    <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-lg">
      <div className={`p-2 rounded-full ${
        status.type === 'settled' ? 'bg-muted' :
        status.type === 'owes' ? 'bg-orange-100 text-orange-600' :
        'bg-green-100 text-green-600'
      }`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1">
        <p className="font-medium">Your Balance</p>
        <p className={`text-lg font-semibold ${status.className}`}>
          {status.text}
        </p>
      </div>
    </div>
  );
}
