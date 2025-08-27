// Zustand store setup for the Mame Split application

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { User, Group, Expense } from '../types';

// Define store types
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
}

interface GroupState {
  groups: Group[];
  currentGroup: Group | null;
  setGroups: (groups: Group[]) => void;
  setCurrentGroup: (group: Group | null) => void;
  addGroup: (group: Group) => void;
}

interface ExpenseState {
  expenses: Expense[];
  setExpenses: (expenses: Expense[]) => void;
  addExpense: (expense: Expense) => void;
}

// Export store creators
export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        isAuthenticated: false,
        login: (user) => set({ user, isAuthenticated: true }),
        logout: () => set({ user: null, isAuthenticated: false }),
      }),
      {
        name: 'auth-storage',
      }
    )
  )
);

export const useGroupStore = create<GroupState>()(
  devtools((set) => ({
    groups: [],
    currentGroup: null,
    setGroups: (groups) => set({ groups }),
    setCurrentGroup: (group) => set({ currentGroup: group }),
    addGroup: (group) => set((state) => ({ groups: [...state.groups, group] })),
  }))
);

export const useExpenseStore = create<ExpenseState>()(
  devtools((set) => ({
    expenses: [],
    setExpenses: (expenses) => set({ expenses }),
    addExpense: (expense) => set((state) => ({ expenses: [...state.expenses, expense] })),
  }))
);