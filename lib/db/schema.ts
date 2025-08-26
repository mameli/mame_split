import { pgTable, primaryKey, text, timestamp, uuid, numeric, date, time, integer } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Users table (managed by Supabase Auth)
export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Groups table
export const groups = pgTable('groups', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Group members table
export const groupMembers = pgTable('group_members', {
  groupId: uuid('group_id').notNull().references(() => groups.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  role: text('role').notNull().default('member'), // 'member', 'admin'
  joinedAt: timestamp('joined_at').defaultNow().notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.groupId, table.userId] }),
}))

// Expenses table
export const expenses = pgTable('expenses', {
  id: uuid('id').primaryKey().defaultRandom(),
  groupId: uuid('group_id').notNull().references(() => groups.id),
  payerId: uuid('payer_id').notNull().references(() => users.id),
  description: text('description').notNull(),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  currency: text('currency').notNull().default('EUR'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Expense splits table
export const expenseSplits = pgTable('expense_splits', {
  expenseId: uuid('expense_id').notNull().references(() => expenses.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  share: numeric('share', { precision: 12, scale: 2 }).notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.expenseId, table.userId] }),
}))

// Settlements table
export const settlements = pgTable('settlements', {
  id: uuid('id').primaryKey().defaultRandom(),
  groupId: uuid('group_id').notNull().references(() => groups.id),
  fromUserId: uuid('from_user').notNull().references(() => users.id),
  toUserId: uuid('to_user').notNull().references(() => users.id),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  currency: text('currency').notNull().default('EUR'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Recurring rules table
export const recurringRules = pgTable('recurring_rules', {
  id: uuid('id').primaryKey().defaultRandom(),
  groupId: uuid('group_id').notNull().references(() => groups.id),
  payerId: uuid('payer_id').notNull().references(() => users.id),
  description: text('description').notNull(),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  currency: text('currency').notNull().default('EUR'),
  frequency: text('frequency', { enum: ['daily', 'weekly', 'monthly'] }).notNull(),
  weekday: integer('weekday'), // 0-6 for Sunday-Saturday (for weekly)
  dayOfMonth: integer('day_of_month'), // 1-31 or -1 for last day (for monthly)
  atTime: time('at_time').notNull(),
  timezone: text('timezone').notNull().default('Europe/Rome'),
  splitMode: text('split_mode', { enum: ['equal', 'custom'] }).notNull(),
  sharesJson: text('shares_json'), // JSON string for custom shares
  startDate: date('start_date').defaultNow().notNull(),
  endDate: date('end_date'),
  lastRun: timestamp('last_run'),
  nextRun: timestamp('next_run'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Recurring runs table
export const recurringRuns = pgTable('recurring_runs', {
  id: uuid('id').primaryKey().defaultRandom(),
  ruleId: uuid('rule_id').notNull().references(() => recurringRules.id),
  periodKey: text('period_key').notNull(),
  expenseId: uuid('expense_id').references(() => expenses.id),
  runAt: timestamp('run_at').defaultNow().notNull(),
}, (table) => ({
  rulePeriodUnique: primaryKey({ columns: [table.ruleId, table.periodKey] }),
}))

// Group balances view (will be created as a database view)
export type GroupBalance = {
  groupId: string
  userId: string
  balance: number
}

// Relations
export const groupsRelations = relations(groups, ({ many }) => ({
  members: many(groupMembers),
  expenses: many(expenses),
  settlements: many(settlements),
  recurringRules: many(recurringRules),
}))

export const groupMembersRelations = relations(groupMembers, ({ one }) => ({
  group: one(groups, {
    fields: [groupMembers.groupId],
    references: [groups.id],
  }),
  user: one(users, {
    fields: [groupMembers.userId],
    references: [users.id],
  }),
}))

export const expensesRelations = relations(expenses, ({ one, many }) => ({
  group: one(groups, {
    fields: [expenses.groupId],
    references: [groups.id],
  }),
  payer: one(users, {
    fields: [expenses.payerId],
    references: [users.id],
  }),
  splits: many(expenseSplits),
}))

export const expenseSplitsRelations = relations(expenseSplits, ({ one }) => ({
  expense: one(expenses, {
    fields: [expenseSplits.expenseId],
    references: [expenses.id],
  }),
  user: one(users, {
    fields: [expenseSplits.userId],
    references: [users.id],
  }),
}))

export const settlementsRelations = relations(settlements, ({ one }) => ({
  group: one(groups, {
    fields: [settlements.groupId],
    references: [groups.id],
  }),
  fromUser: one(users, {
    fields: [settlements.fromUserId],
    references: [users.id],
    relationName: 'from_user',
  }),
  toUser: one(users, {
    fields: [settlements.toUserId],
    references: [users.id],
    relationName: 'to_user',
  }),
}))

export const recurringRulesRelations = relations(recurringRules, ({ one, many }) => ({
  group: one(groups, {
    fields: [recurringRules.groupId],
    references: [groups.id],
  }),
  payer: one(users, {
    fields: [recurringRules.payerId],
    references: [users.id],
  }),
  runs: many(recurringRuns),
}))