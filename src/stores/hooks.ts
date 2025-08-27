// Custom hooks for easier Zustand store usage
import { useAuthStore, useGroupStore, useExpenseStore } from './index';

// Auth hooks
export const useAuth = () => {
  const { user, isAuthenticated, login, logout } = useAuthStore();
  return { user, isAuthenticated, login, logout };
};

export const useAuthActions = () => {
  const { login, logout } = useAuthStore();
  return { login, logout };
};

// Group hooks
export const useGroups = () => {
  const { groups, currentGroup, setGroups, setCurrentGroup, addGroup } = useGroupStore();
  return { groups, currentGroup, setGroups, setCurrentGroup, addGroup };
};

export const useGroupActions = () => {
  const { setGroups, setCurrentGroup, addGroup } = useGroupStore();
  return { setGroups, setCurrentGroup, addGroup };
};

export const useCurrentGroup = () => {
  const { currentGroup, setCurrentGroup } = useGroupStore();
  return { currentGroup, setCurrentGroup };
};

// Expense hooks
export const useExpenses = () => {
  const { expenses, setExpenses, addExpense } = useExpenseStore();
  return { expenses, setExpenses, addExpense };
};

export const useExpenseActions = () => {
  const { setExpenses, addExpense } = useExpenseStore();
  return { setExpenses, addExpense };
};

// Combined hooks for common operations
export const useAppData = () => {
  const { groups } = useGroups();
  const { expenses } = useExpenses();
  const { user } = useAuth();
  
  return {
    groups,
    expenses,
    user,
    // Filter expenses by current group if available
  };
};

// Utility hooks
export const useGroupExpenses = (groupId?: string) => {
  const { expenses } = useExpenses();
  const { currentGroup } = useCurrentGroup();
  
  const targetGroupId = groupId || currentGroup?.id;
  const groupExpenses = targetGroupId 
    ? expenses.filter(expense => expense.group_id === targetGroupId)
    : [];
  
  return {
    expenses: groupExpenses,
    groupId: targetGroupId,
    isEmpty: groupExpenses.length === 0
  };
};

export const useGroupBalances = (groupId?: string) => {
  const { expenses } = useExpenses();
  const { currentGroup } = useCurrentGroup();
  
  const targetGroupId = groupId || currentGroup?.id;
  
  if (!targetGroupId) {
    return { balances: [], totalBalance: 0 };
  }
  
  const groupExpenses = expenses.filter(expense => expense.group_id === targetGroupId);
  
  // Calculate balances per user
  const userBalances = new Map<string, number>();
  
  groupExpenses.forEach(expense => {
    // Each person owes an equal share of the expense
    const sharePerPerson = expense.amount / 2; // Assuming 2 people for now
    
    // The person who paid gets credited the full amount
    userBalances.set(expense.paid_by_id, (userBalances.get(expense.paid_by_id) || 0) + expense.amount);
    
    // The other person gets debited their share
    // For simplicity, we'll assume there's always another user
    // In a real app, you'd track all members and their shares
    const otherUsers = Array.from(userBalances.keys()).filter(id => id !== expense.paid_by_id);
    if (otherUsers.length > 0) {
      const otherUserId = otherUsers[0]; // Simplified - in real app, track all members
      userBalances.set(otherUserId, (userBalances.get(otherUserId) || 0) - sharePerPerson);
    }
  });
  
  const balances = Array.from(userBalances.entries()).map(([user_id, amount]) => ({
    user_id,
    amount
  }));
  
  const totalBalance = balances.reduce((sum, balance) => sum + balance.amount, 0);
  
  return {
    balances,
    totalBalance,
    isEmpty: balances.length === 0
  };
};