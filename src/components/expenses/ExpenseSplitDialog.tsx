'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CreateExpenseFormSchema, CreateExpenseFormData } from '@/models';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calculator, Users, Split } from 'lucide-react';

interface ExpenseSplitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  members: Array<{ id: string; name: string; email: string }>;
  onSubmit: (data: CreateExpenseFormData) => void;
}

interface SplitMember {
  id: string;
  name: string;
  amount: number;
}

export default function ExpenseSplitDialog({
  open,
  onOpenChange,
  groupId,
  members,
  onSubmit,
}: ExpenseSplitDialogProps) {
  const [splitType, setSplitType] = useState<'equal' | 'custom'>('equal');
  const [customSplits, setCustomSplits] = useState<SplitMember[]>(
    members.map(member => ({ id: member.id, name: member.name, amount: 0 }))
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<CreateExpenseFormData>({
    resolver: zodResolver(CreateExpenseFormSchema),
    defaultValues: {
      title: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      split_type: 'equal',
      custom_splits: [],
    },
  });

  const watchedAmount = watch('amount');
  const totalAmount = parseFloat(watchedAmount) || 0;

  const handleSplitTypeChange = (type: 'equal' | 'custom') => {
    setSplitType(type);
    if (type === 'equal') {
      const equalAmount = members.length > 0 ? totalAmount / members.length : 0;
      const updatedSplits = customSplits.map(member => ({
        ...member,
        amount: equalAmount,
      }));
      setCustomSplits(updatedSplits);
    }
  };

  const handleCustomSplitChange = (memberId: string, amount: string) => {
    const numericAmount = parseFloat(amount) || 0;
    const updatedSplits = customSplits.map(member =>
      member.id === memberId ? { ...member, amount: numericAmount } : member
    );
    setCustomSplits(updatedSplits);
  };

  const handleFormSubmit = (data: CreateExpenseFormData) => {
    const formData = {
      ...data,
      split_type: splitType,
      custom_splits: splitType === 'custom' ? customSplits.map(split => ({
        member_id: split.id,
        amount: split.amount,
      })) : undefined,
    };
    onSubmit(formData);
    onOpenChange(false);
    // Reset form
    setSplitType('equal');
    setCustomSplits(members.map(member => ({ id: member.id, name: member.name, amount: 0 })));
  };

  const calculateTotalSplit = () => {
    return customSplits.reduce((sum, member) => sum + member.amount, 0);
  };

  const totalSplit = calculateTotalSplit();
  const splitDifference = totalAmount - totalSplit;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Add New Expense
          </DialogTitle>
          <DialogDescription>
            Create a new expense and split it between group members
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(handleFormSubmit as any)} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Expense Title</Label>
              <Input
                id="title"
                placeholder="e.g., Dinner at Restaurant"
                {...register('title')}
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="amount">Amount (€)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register('amount')}
              />
              {errors.amount && (
                <p className="text-sm text-red-500">{errors.amount.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                {...register('date')}
              />
              {errors.date && (
                <p className="text-sm text-red-500">{errors.date.message}</p>
              )}
            </div>
          </div>

          {/* Split Type Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Split Type</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={splitType === 'equal' ? 'default' : 'outline'}
                onClick={() => handleSplitTypeChange('equal')}
                className="flex items-center gap-2"
              >
                <Users className="h-4 w-4" />
                Equal Split
              </Button>
              <Button
                type="button"
                variant={splitType === 'custom' ? 'default' : 'outline'}
                onClick={() => handleSplitTypeChange('custom')}
                className="flex items-center gap-2"
              >
                <Split className="h-4 w-4" />
                Custom Split
              </Button>
            </div>
          </div>

          {/* Split Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Split Details</CardTitle>
              <CardDescription>
                {splitType === 'equal' 
                  ? `Each member pays €${members.length > 0 ? (totalAmount / members.length).toFixed(2) : '0.00'}`
                  : 'Custom amounts for each member'
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">
                        {member.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{member.name}</p>
                      <p className="text-sm text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {splitType === 'equal' ? (
                      <Badge variant="secondary">
                        €{members.length > 0 ? (totalAmount / members.length).toFixed(2) : '0.00'}
                      </Badge>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={customSplits.find(m => m.id === member.id)?.amount || ''}
                          onChange={(e) => handleCustomSplitChange(member.id, e.target.value)}
                          className="w-24"
                        />
                        <span className="text-sm text-muted-foreground">€</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {splitType === 'custom' && (
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Total Split:</span>
                    <span className={`font-bold ${Math.abs(splitDifference) > 0.01 ? 'text-red-500' : 'text-green-500'}`}>
                      €{totalSplit.toFixed(2)}
                      {Math.abs(splitDifference) > 0.01 && (
                        <span className="ml-2 text-sm">
                          ({splitDifference > 0 ? '+' : ''}€{splitDifference.toFixed(2)})
                        </span>
                      )}
                    </span>
                  </div>
                  {Math.abs(splitDifference) > 0.01 && (
                    <p className="text-sm text-red-500 mt-1">
                      Split amounts must equal the total expense amount
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting || (splitType === 'custom' && Math.abs(splitDifference) > 0.01)}>
              {isSubmitting ? 'Creating...' : 'Create Expense'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}