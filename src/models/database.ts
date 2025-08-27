// Database schema definitions for Supabase and Drizzle ORM

import { sql } from 'drizzle-orm';
import { pgTable, text, timestamp, numeric, uuid, index, boolean } from 'drizzle-orm/pg-core';

// Users table for authentication and session isolation
export const users = pgTable(
  'users',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    email: text('email').notNull().unique(),
    name: text('name').notNull(),
    avatar_url: text('avatar_url'),
    created_at: timestamp('created_at').defaultNow().notNull(),
    updated_at: timestamp('updated_at').defaultNow().notNull(),
  },
  table => ({
    emailIndex: index('idx_users_email').on(table.email),
  })
);

// Groups table for expense groups
export const groups = pgTable(
  'groups',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text('name').notNull(),
    description: text('description'),
    creator_id: text('creator_id')
      .notNull()
      .references(() => users.id),
    created_at: timestamp('created_at').defaultNow().notNull(),
    updated_at: timestamp('updated_at').defaultNow().notNull(),
  },
  table => ({
    creatorIndex: index('idx_groups_creator_id').on(table.creator_id),
  })
);

// Group members table for managing group membership
export const groupMembers = pgTable(
  'group_members',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    group_id: text('group_id')
      .notNull()
      .references(() => groups.id),
    user_id: text('user_id')
      .notNull()
      .references(() => users.id),
    name: text('name').notNull(), // Name at the time of joining for historical accuracy
    email: text('email').notNull(), // Email at the time of joining
    joined_at: timestamp('joined_at').defaultNow().notNull(),
    left_at: timestamp('left_at'),
  },
  table => ({
    groupUserIndex: index('idx_group_members_group_user').on(table.group_id, table.user_id),
    groupIndex: index('idx_group_members_group_id').on(table.group_id),
    userIndex: index('idx_group_members_user_id').on(table.user_id),
  })
);

// Expenses table for individual expense tracking
export const expenses = pgTable(
  'expenses',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    title: text('title').notNull(),
    amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
    paid_by_id: text('paid_by_id')
      .notNull()
      .references(() => users.id),
    group_id: text('group_id')
      .notNull()
      .references(() => groups.id),
    date: timestamp('date').defaultNow().notNull(),
    description: text('description'),
    receipt_url: text('receipt_url'),
    created_at: timestamp('created_at').defaultNow().notNull(),
    updated_at: timestamp('updated_at').defaultNow().notNull(),
  },
  table => ({
    groupIndex: index('idx_expenses_group_id').on(table.group_id),
    paidByIndex: index('idx_expenses_paid_by_id').on(table.paid_by_id),
    dateIndex: index('idx_expenses_date').on(table.date),
  })
);

// Expense splits table for tracking how expenses are divided
export const expenseSplits = pgTable(
  'expense_splits',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    expense_id: text('expense_id')
      .notNull()
      .references(() => expenses.id),
    member_id: text('member_id')
      .notNull()
      .references(() => users.id),
    amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
    is_equal_split: boolean('is_equal_split').default(true).notNull(),
    created_at: timestamp('created_at').defaultNow().notNull(),
  },
  table => ({
    expenseIndex: index('idx_expense_splits_expense_id').on(table.expense_id),
    memberIndex: index('idx_expense_splits_member_id').on(table.member_id),
    expenseMemberIndex: index('idx_expense_splits_expense_member').on(
      table.expense_id,
      table.member_id
    ),
  })
);

// Indexes for common queries
export const indexes = {
  groupsByCreator: sql`CREATE INDEX IF NOT EXISTS idx_groups_creator ON groups(creator_id)`,
  expensesByGroup: sql`CREATE INDEX IF NOT EXISTS idx_expenses_group ON expenses(group_id)`,
  expensesByDate: sql`CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date)`,
  splitsByExpense: sql`CREATE INDEX IF NOT EXISTS idx_splits_expense ON expense_splits(expense_id)`,
  splitsByMember: sql`CREATE INDEX IF NOT EXISTS idx_splits_member ON expense_splits(member_id)`,
};

// Database views for common queries
export const views = {
  groupBalances: sql`
    CREATE OR REPLACE VIEW group_balances AS
    SELECT 
      g.id as group_id,
      g.name as group_name,
      u.id as user_id,
      u.name as user_name,
      COALESCE(
        SUM(e.amount) * COUNT(DISTINCT e.id) / COUNT(DISTINCT gm.id) -
        COALESCE(SUM(es.amount), 0),
        0
      ) as balance
    FROM groups g
    LEFT JOIN group_members gm ON g.id = gm.group_id
    LEFT JOIN expenses e ON g.id = e.group_id AND e.paid_by_id = gm.user_id
    LEFT JOIN expense_splits es ON e.id = es.expense_id AND gm.user_id = es.member_id
    LEFT JOIN users u ON gm.user_id = u.id
    GROUP BY g.id, g.name, u.id, u.name
  `,

  userExpenses: sql`
    CREATE OR REPLACE VIEW user_expenses AS
    SELECT 
      e.id,
      e.title,
      e.amount,
      e.date,
      e.group_id,
      g.name as group_name,
      u.name as paid_by_name,
      COUNT(DISTINCT es.member_id) as split_count,
      COALESCE(SUM(es.amount), 0) as total_splits
    FROM expenses e
    LEFT JOIN groups g ON e.group_id = g.id
    LEFT JOIN users u ON e.paid_by_id = u.id
    LEFT JOIN expense_splits es ON e.id = es.expense_id
    GROUP BY e.id, e.title, e.amount, e.date, e.group_id, g.name, u.name
  `,
};

// Database triggers for maintaining updated_at timestamps
export const triggers = {
  updateGroupsUpdatedAt: sql`
    CREATE OR REPLACE FUNCTION update_groups_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `,

  updateExpensesUpdatedAt: sql`
    CREATE OR REPLACE FUNCTION update_expenses_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `,

  enableGroupsTrigger: sql`
    CREATE TRIGGER update_groups_updated_at
    BEFORE UPDATE ON groups
    FOR EACH ROW
    EXECUTE FUNCTION update_groups_updated_at();
  `,

  enableExpensesTrigger: sql`
    CREATE TRIGGER update_expenses_updated_at
    BEFORE UPDATE ON expenses
    FOR EACH ROW
    EXECUTE FUNCTION update_expenses_updated_at();
  `,
};

// Database constraints
export const constraints = {
  // Ensure expense splits don't exceed the expense amount
  validExpenseSplit: sql`
    ALTER TABLE expense_splits 
    ADD CONSTRAINT valid_expense_split 
    CHECK (expense_id IN (
      SELECT id FROM expenses e 
      WHERE e.amount >= COALESCE(
        (SELECT SUM(amount) FROM expense_splits WHERE expense_id = e.id), 
        0
      )
    ))
  `,

  // Ensure a user can't be added to the same group twice
  uniqueGroupMember: sql`
    ALTER TABLE group_members 
    ADD CONSTRAINT unique_group_member 
    UNIQUE (group_id, user_id)
  `,

  // Ensure expenses have positive amounts
  positiveExpenseAmount: sql`
    ALTER TABLE expenses 
    ADD CONSTRAINT positive_expense_amount 
    CHECK (amount > 0)
  `,

  // Ensure expense splits have positive amounts
  positiveSplitAmount: sql`
    ALTER TABLE expense_splits 
    ADD CONSTRAINT positive_split_amount 
    CHECK (amount > 0)
  `,
};

// Database seed data
export const seedData = {
  // Default user for development
  defaultUser: {
    id: 'dev-user-1',
    email: 'dev@example.com',
    name: 'Developer User',
    created_at: new Date().toISOString(),
  },

  // Sample groups
  sampleGroups: [
    {
      id: 'sample-group-1',
      name: 'Trip to Japan',
      description: 'Summer vacation 2024',
      creator_id: 'dev-user-1',
      created_at: new Date().toISOString(),
    },
    {
      id: 'sample-group-2',
      name: 'Apartment Rent',
      description: 'Monthly apartment expenses',
      creator_id: 'dev-user-1',
      created_at: new Date().toISOString(),
    },
  ],

  // Sample expenses
  sampleExpenses: [
    {
      id: 'sample-expense-1',
      title: 'Hotel Booking',
      amount: 200.0,
      paid_by_id: 'dev-user-1',
      group_id: 'sample-group-1',
      date: new Date().toISOString(),
    },
    {
      id: 'sample-expense-2',
      title: 'Flight Tickets',
      amount: 800.0,
      paid_by_id: 'dev-user-1',
      group_id: 'sample-group-1',
      date: new Date().toISOString(),
    },
  ],
};

// Database migration helpers
export const migrations = {
  // Create all tables
  createTables: sql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      avatar_url TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
    
    CREATE TABLE IF NOT EXISTS groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      creator_id TEXT NOT NULL REFERENCES users(id),
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
    
    CREATE TABLE IF NOT EXISTS group_members (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL REFERENCES groups(id),
      user_id TEXT NOT NULL REFERENCES users(id),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      joined_at TIMESTAMP DEFAULT NOW(),
      left_at TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      paid_by_id TEXT NOT NULL REFERENCES users(id),
      group_id TEXT NOT NULL REFERENCES groups(id),
      date TIMESTAMP DEFAULT NOW(),
      description TEXT,
      receipt_url TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
    
    CREATE TABLE IF NOT EXISTS expense_splits (
      id TEXT PRIMARY KEY,
      expense_id TEXT NOT NULL REFERENCES expenses(id),
      member_id TEXT NOT NULL REFERENCES users(id),
      amount DECIMAL(10,2) NOT NULL,
      is_equal_split BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `,

  // Drop all tables (for cleanup)
  dropTables: sql`
    DROP TABLE IF EXISTS expense_splits CASCADE;
    DROP TABLE IF EXISTS expenses CASCADE;
    DROP TABLE IF EXISTS group_members CASCADE;
    DROP TABLE IF EXISTS groups CASCADE;
    DROP TABLE IF EXISTS users CASCADE;
  `,
};
