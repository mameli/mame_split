// Zustand store setup for the Mame Split application

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { User, Group, Expense } from '../types';

// Define store types
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (user: User) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

interface GroupState {
  groups: Group[];
  currentGroup: Group | null;
  isLoading: boolean;
  error: string | null;
  setGroups: (groups: Group[]) => void;
  setCurrentGroup: (group: Group | null) => void;
  addGroup: (group: Group) => void;
  updateGroup: (groupId: string, updates: Partial<Group>) => void;
  removeGroup: (groupId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

interface ExpenseState {
  expenses: Expense[];
  isLoading: boolean;
  error: string | null;
  setExpenses: (expenses: Expense[]) => void;
  addExpense: (expense: Expense) => void;
  updateExpense: (expenseId: string, updates: Partial<Expense>) => void;
  removeExpense: (expenseId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

interface UIState {
  sidebarOpen: boolean;
  loadingOverlay: boolean;
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    timestamp: Date;
  }>;
  toggleSidebar: () => void;
  setLoadingOverlay: (loading: boolean) => void;
  addNotification: (notification: Omit<UIState['notifications'][0], 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

// Auth Store
export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      set => ({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        login: user => set({ user, isAuthenticated: true, error: null }),
        logout: () => set({ user: null, isAuthenticated: false, error: null }),
        setLoading: loading => set({ isLoading: loading }),
        setError: error => set({ error }),
      }),
      {
        name: 'auth-storage',
        partialize: state => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
        // Only persist on client side
        skipHydration: true,
      }
    )
  )
);

// Group Store
export const useGroupStore = create<GroupState>()(
  devtools(set => ({
    groups: [],
    currentGroup: null,
    isLoading: false,
    error: null,
    setGroups: groups => set({ groups, error: null }),
    setCurrentGroup: group => set({ currentGroup: group, error: null }),
    addGroup: group =>
      set(state => ({
        groups: [...state.groups, group],
        error: null,
      })),
    updateGroup: (groupId, updates) =>
      set(state => ({
        groups: state.groups.map(group =>
          group.id === groupId ? { ...group, ...updates } : group
        ),
        currentGroup:
          state.currentGroup?.id === groupId
            ? { ...state.currentGroup, ...updates }
            : state.currentGroup,
        error: null,
      })),
    removeGroup: groupId =>
      set(state => ({
        groups: state.groups.filter(group => group.id !== groupId),
        currentGroup: state.currentGroup?.id === groupId ? null : state.currentGroup,
        error: null,
      })),
    setLoading: loading => set({ isLoading: loading }),
    setError: error => set({ error }),
  }))
);

// Expense Store
export const useExpenseStore = create<ExpenseState>()(
  devtools(set => ({
    expenses: [],
    isLoading: false,
    error: null,
    setExpenses: expenses => set({ expenses, error: null }),
    addExpense: expense =>
      set(state => ({
        expenses: [...state.expenses, expense],
        error: null,
      })),
    updateExpense: (expenseId, updates) =>
      set(state => ({
        expenses: state.expenses.map(expense =>
          expense.id === expenseId ? { ...expense, ...updates } : expense
        ),
        error: null,
      })),
    removeExpense: expenseId =>
      set(state => ({
        expenses: state.expenses.filter(expense => expense.id !== expenseId),
        error: null,
      })),
    setLoading: loading => set({ isLoading: loading }),
    setError: error => set({ error }),
  }))
);

// UI Store
export const useUIStore = create<UIState>()(
  devtools(set => ({
    sidebarOpen: false,
    loadingOverlay: false,
    notifications: [],
    toggleSidebar: () => set(state => ({ sidebarOpen: !state.sidebarOpen })),
    setLoadingOverlay: loading => set({ loadingOverlay: loading }),
    addNotification: notification =>
      set(state => ({
        notifications: [
          ...state.notifications,
          {
            ...notification,
            id: Date.now().toString(),
            timestamp: new Date(),
          },
        ],
      })),
    removeNotification: id =>
      set(state => ({
        notifications: state.notifications.filter(n => n.id !== id),
      })),
    clearNotifications: () => set({ notifications: [] }),
  }))
);
