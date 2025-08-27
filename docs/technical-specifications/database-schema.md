# Database Schema - Mame Split Application

This document outlines the database schema for the Mame Split expense tracking application using Drizzle ORM with PostgreSQL via Supabase.

## 📊 Database Overview

### Database Provider
- **PostgreSQL** (hosted on Supabase)
- **Drizzle ORM** for type-safe database operations
- **Supabase Auth** for user authentication

### Connection Configuration
```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const client = createClient(supabaseUrl, supabaseKey)

// For Drizzle ORM
const connectionString = process.env.DATABASE_URL!
const sql = postgres(connectionString)
export const db = drizzle(sql, { schema })

// For Supabase client operations
export const supabase = client
```

## 🗄️ Database Schema

### Users Table
Stores user information from Supabase Auth.

```typescript
// schema.ts
import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { createId } from '@paralleldrive/cuid2'

export const users = pgTable('users', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  avatar: text('avatar'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
```

### Groups Table
Main entity for expense groups.

```typescript
export const groups = pgTable('groups', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  name: text('name').notNull(),
  description: text('description'),
  currency: text('currency').notNull().default('EUR'),
  creatorId: text('creator_id').notNull().references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
```

### Group Members Table
Manages group membership.

```typescript
export const groupMembers = pgTable('group_members', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  groupId: text('group_id').notNull().references(() => groups.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(), // Name at time of joining (can differ from user's current name)
  email: text('email').notNull(), // Email at time of joining
  joinedAt: timestamp('joined_at').defaultNow().notNull(),
  
  // Unique constraint to prevent duplicate memberships
  $primaryKey: { columns: [groupId, userId], name: 'group_members_user_group_unique' }
})
```

### Expenses Table
Stores individual expense records.

```typescript
export const expenses = pgTable('expenses', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  groupId: text('group_id').notNull().references(() => groups.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  currency: text('currency').notNull().default('EUR'),
  paidById: text('paid_by_id').notNull().references(() => groupMembers.id),
  date: timestamp('date').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
```

### Expense Splits Table
Manages how expenses are split between group members.

```typescript
export const expenseSplits = pgTable('expense_splits', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  expenseId: text('expense_id').notNull().references(() => expenses.id, { onDelete: 'cascade' }),
  memberId: text('member_id').notNull().references(() => groupMembers.id, { onDelete: 'cascade' }),
  amountOwed: decimal('amount_owed', { precision: 10, scale: 2 }).notNull(),
  amountPaid: decimal('amount_paid', { precision: 10, scale: 2 }).default('0').notNull(),
  splitType: text('split_type').notNull().default('EQUAL'), // EQUAL, CUSTOM, PERCENTAGE, SHARES
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
```

### Settlements Table
Tracks settlements between users.

```typescript
export const settlements = pgTable('settlements', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  groupId: text('group_id').notNull().references(() => groups.id, { onDelete: 'cascade' }),
  fromUserId: text('from_user_id').notNull().references(() => groupMembers.id),
  toUserId: text('to_user_id').notNull().references(() => groupMembers.id),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  description: text('description'),
  status: text('status').notNull().default('PENDING'), // PENDING, COMPLETED, FAILED
  settledAt: timestamp('settled_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
```

### Notifications Table
Stores user notifications (future enhancement).

```typescript
export const notifications = pgTable('notifications', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: text('type').notNull(), // 'expense', 'payment', 'group_invite', etc.
  read: boolean('read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
```

## 🔗 Database Relationships

### Relationship Diagram
```mermaid
erDiagram
    USERS ||--o{ GROUPS : creates
    USERS ||--o{ GROUP_MEMBERS : member_of
    GROUPS ||--o{ GROUP_MEMBERS : has
    GROUPS ||--o{ EXPENSES : contains
    GROUP_MEMBERS ||--o{ EXPENSES : paid_by
    EXPENSES ||--o{ EXPENSE_SPLITS : split_between
    GROUP_MEMBERS ||--o{ EXPENSE_SPLITS : owes_for
    GROUP_MEMBERS ||--o{ SETTLEMENTS : sends
    GROUP_MEMBERS ||--o{ SETTLEMENTS : receives
    GROUPS ||--o{ SETTLEMENTS : contains
    USERS ||--o{ NOTIFICATIONS : receives

    USERS {
        text id PK
        text email
        text name
        text avatar
        timestamp created_at
        timestamp updated_at
    }

    GROUPS {
        text id PK
        text name
        text description
        text currency
        text creator_id FK
        timestamp created_at
        timestamp updated_at
    }

    GROUP_MEMBERS {
        text id PK
        text group_id FK
        text user_id FK
        text name
        text email
        timestamp joined_at
    }

    EXPENSES {
        text id PK
        text group_id FK
        text title
        text description
        decimal amount
        text currency
        text paid_by_id FK
        timestamp date
        timestamp created_at
        timestamp updated_at
    }

    EXPENSE_SPLITS {
        text id PK
        text expense_id FK
        text member_id FK
        decimal amount_owed
        decimal amount_paid
        text split_type
        timestamp created_at
        timestamp updated_at
    }

    SETTLEMENTS {
        text id PK
        text group_id FK
        text from_user_id FK
        text to_user_id FK
        decimal amount
        text description
        text status
        timestamp settled_at
        timestamp created_at
        timestamp updated_at
    }

    NOTIFICATIONS {
        text id PK
        text user_id FK
        text title
        text message
        text type
        boolean read
        timestamp created_at
    }
```

### Foreign Key Relationships
```typescript
// Groups -> Users (creator)
groups.creatorId -> users.id

// GroupMembers -> Groups
groupMembers.groupId -> groups.id

// GroupMembers -> Users  
groupMembers.userId -> users.id

// Expenses -> Groups
expenses.groupId -> groups.id

// Expenses -> GroupMembers (paid by)
expenses.paidById -> groupMembers.id

// ExpenseSplits -> Expenses
expenseSplits.expenseId -> expenses.id

// ExpenseSplits -> GroupMembers
expenseSplits.memberId -> groupMembers.id

// Settlements -> Groups
settlements.groupId -> groups.id

// Settlements -> GroupMembers (from user)
settlements.fromUserId -> groupMembers.id

// Settlements -> GroupMembers (to user)
settlements.toUserId -> groupMembers.id

// Notifications -> Users
notifications.userId -> users.id
```

## 📝 Database Indexes

### Performance Indexes
```sql
-- Groups table indexes
CREATE INDEX idx_groups_creator_id ON groups(creator_id);
CREATE INDEX idx_groups_created_at ON groups(created_at DESC);

-- GroupMembers table indexes
CREATE INDEX idx_group_members_group_id ON group_members(group_id);
CREATE INDEX idx_group_members_user_id ON group_members(user_id);
CREATE INDEX idx_group_members_group_user ON group_members(group_id, user_id);

-- Expenses table indexes
CREATE INDEX idx_expenses_group_id ON expenses(group_id);
CREATE INDEX idx_expenses_paid_by_id ON expenses(paid_by_id);
CREATE INDEX idx_expenses_date ON expenses(date DESC);
CREATE INDEX idx_expenses_group_date ON expenses(group_id, date DESC);

-- ExpenseSplits table indexes
CREATE INDEX idx_expense_splits_expense_id ON expense_splits(expense_id);
CREATE INDEX idx_expense_splits_member_id ON expense_splits(member_id);
CREATE INDEX idx_expense_splits_member_expense ON expense_splits(member_id, expense_id);

-- Settlements table indexes
CREATE INDEX idx_settlements_group_id ON settlements(group_id);
CREATE INDEX idx_settlements_from_user_id ON settlements(from_user_id);
CREATE INDEX idx_settlements_to_user_id ON settlements(to_user_id);
CREATE INDEX idx_settlements_status ON settlements(status);
CREATE INDEX idx_settlements_group_users ON settlements(group_id, from_user_id, to_user_id);

-- Notifications table indexes
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
```

### Full-Text Search Indexes
```sql
-- For searching groups
CREATE INDEX idx_groups_search ON groups 
USING gin(to_tsvector('italian', name || ' ' || coalesce(description, '')));

-- For searching expenses
CREATE INDEX idx_expenses_search ON expenses 
USING gin(to_tsvector('italian', title || ' ' || coalesce(description, '')));
```

## 🔄 Database Views

### Group Balances View
```sql
CREATE MATERIALIZED VIEW group_balances AS
SELECT 
  g.id as group_id,
  g.name as group_name,
  gm.id as member_id,
  u.name as member_name,
  u.email as member_email,
  COALESCE(
    (SELECT SUM(e.amount) 
     FROM expenses e 
     WHERE e.groupId = g.id AND e.paidById = gm.id) -
    (SELECT COALESCE(SUM(ps.amountPaid), 0) 
     FROM expense_splits ps 
     JOIN expenses e ON ps.expenseId = e.id
     WHERE e.groupId = g.id AND ps.memberId = gm.id),
    0
  ) as balance,
  COALESCE(
    (SELECT SUM(e.amount) 
     FROM expenses e 
     WHERE e.groupId = g.id AND e.paidById = gm.id),
    0
  ) as total_paid,
  COALESCE(
    (SELECT SUM(ps.amountOwed) 
     FROM expense_splits ps 
     JOIN expenses e ON ps.expenseId = e.id
     WHERE e.groupId = g.id AND ps.memberId = gm.id),
    0
  ) as total_owed
FROM groups g
JOIN group_members gm ON g.id = gm.groupId
JOIN users u ON gm.userId = u.id;

-- Index for the view
CREATE INDEX idx_group_balances_group_member ON group_balances(group_id, member_id);
```

### Group Summary View
```sql
CREATE MATERIALIZED VIEW group_summary AS
SELECT 
  g.id as group_id,
  g.name as group_name,
  g.description as group_description,
  g.currency as group_currency,
  u.name as creator_name,
  u.email as creator_email,
  COUNT(DISTINCT gm.id) as member_count,
  COUNT(DISTINCT e.id) as expense_count,
  COALESCE(SUM(e.amount), 0) as total_expenses,
  COALESCE(SUM(e.amount) - COALESCE(SUM(ps.amountPaid), 0), 0) as net_balance,
  MAX(e.date) as last_expense_date
FROM groups g
JOIN users u ON g.creatorId = u.id
LEFT JOIN group_members gm ON g.id = gm.groupId
LEFT JOIN expenses e ON g.id = e.groupId
LEFT JOIN expense_splits ps ON e.id = ps.expenseId
GROUP BY g.id, g.name, g.description, g.currency, u.name, u.email;

-- Index for the view
CREATE INDEX idx_group_summary_group_id ON group_summary(group_id);
```

## 🛠️ Database Migrations

### Migration Structure
```typescript
// migrations/001_initial_schema.ts
import { sql } from 'drizzle-orm'
import { pgTable, text, timestamp, uuid, decimal } from 'drizzle-orm/pg-core'

export const migrations = {
  up: async (db: any) => {
    await sql`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
      CREATE EXTENSION IF NOT EXISTS "pg_trgm";
    `
    
    // Create tables
    await db.execute(`
      CREATE TABLE users (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        avatar TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `)
    
    // Create other tables...
  },
  
  down: async (db: any) => {
    // Drop tables in reverse order
    await db.execute('DROP TABLE IF EXISTS expense_splits CASCADE;')
    await db.execute('DROP TABLE IF EXISTS expenses CASCADE;')
    await db.execute('DROP TABLE IF EXISTS group_members CASCADE;')
    await db.execute('DROP TABLE IF EXISTS groups CASCADE;')
    await db.execute('DROP TABLE IF EXISTS users CASCADE;')
  }
}
```

### Migration Commands
```bash
# Create migration
npx drizzle-kit generate:sqlite --name initial_schema

# Run migration
npx drizzle-kit migrate

# Reset database (development only)
npx drizzle-kit migrate:reset
```

## 🔒 Database Security

### Row Level Security (RLS)
```sql
-- Enable RLS on all tables
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;

-- Policies for groups
CREATE POLICY "Users can view groups they belong to" ON groups
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members 
      WHERE group_members.group_id = groups.id 
      AND group_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create groups" ON groups
  FOR INSERT WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Users can update their own groups" ON groups
  FOR UPDATE USING (auth.uid() = creator_id);

-- Policies for group_members
CREATE POLICY "Users can view group memberships" ON group_members
  FOR SELECT USING (
    user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM groups 
      WHERE groups.id = group_members.group_id 
      AND groups.creator_id = auth.uid()
    )
  );

CREATE POLICY "Users can add themselves to groups" ON group_members
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Policies for expenses
CREATE POLICY "Users can view expenses in their groups" ON expenses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members 
      WHERE group_members.group_id = expenses.group_id 
      AND group_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create expenses in their groups" ON expenses
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM group_members 
      WHERE group_members.group_id = expenses.group_id 
      AND group_members.user_id = auth.uid()
    )
  );

-- Policies for expense_splits
CREATE POLICY "Users can view expense splits" ON expense_splits
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members 
      JOIN expenses ON expenses.id = expense_splits.expense_id
      WHERE group_members.group_id = expenses.group_id 
      AND group_members.user_id = auth.uid()
    )
  );
```

### Supabase Auth Integration
```typescript
// lib/auth.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}
```

## 📊 Database Optimization

### Query Optimization
```typescript
// Optimized query for group dashboard
export async function getGroupDashboard(groupId: string, userId: string) {
  const result = await db.execute({
    sql: `
      SELECT 
        g.*,
        COUNT(DISTINCT gm.id) as member_count,
        COUNT(DISTINCT e.id) as expense_count,
        COALESCE(SUM(e.amount), 0) as total_expenses,
        COALESCE(
          (SELECT SUM(e.amount) 
           FROM expenses e 
           WHERE e.groupId = g.id AND e.paidById = ?),
          0
        ) as my_total_paid,
        COALESCE(
          (SELECT SUM(ps.amountOwed) 
           FROM expense_splits ps 
           JOIN expenses e ON ps.expenseId = e.id
           WHERE e.groupId = g.id AND ps.memberId = ?),
          0
        ) as my_total_owed
      FROM groups g
      LEFT JOIN group_members gm ON g.id = gm.groupId
      LEFT JOIN expenses e ON g.id = e.groupId
      WHERE g.id = ? AND (g.creatorId = ? OR EXISTS (
        SELECT 1 FROM group_members 
        WHERE group_members.group_id = g.id AND group_members.user_id = ?
      ))
      GROUP BY g.id
    `,
    params: [userId, userId, groupId, userId, userId]
  })
  
  return result[0]
}
```

### Connection Pooling
```typescript
// lib/database.ts
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema'

// Create connection pool
const connectionString = process.env.DATABASE_URL!
const sql = postgres(connectionString, {
  max: 10, // Maximum number of connections in the pool
  idle_timeout: 20, // Close connections after 20 seconds of inactivity
  connect_timeout: 10, // Timeout for establishing a connection
  prepare: false, // Disable prepared statements for connection pooling
})

export const db = drizzle(sql, { schema })

// Health check function
export async function checkDatabaseHealth() {
  try {
    await sql`SELECT 1`
    return { status: 'healthy', timestamp: new Date().toISOString() }
  } catch (error) {
    return { 
      status: 'unhealthy', 
      error: error.message, 
      timestamp: new Date().toISOString() 
    }
  }
}
```

## 🔧 Database Integration Points

### Drizzle ORM Integration
```typescript
// lib/db.ts
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const connectionString = process.env.DATABASE_URL!
const client = postgres(connectionString)

export const db = drizzle(client, { 
  schema,
  logger: process.env.NODE_ENV === 'development',
})

// Helper functions for common operations
export async function findUserById(id: string) {
  return db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1)
}

export async function findUserByEmail(email: string) {
  return db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1)
}

export async function createGroup(data: typeof schema.groups.$inferInsert) {
  return db.insert(schema.groups).values(data).returning()
}

export async function findGroupsByUserId(userId: string) {
  return db
    .select({
      id: schema.groups.id,
      name: schema.groups.name,
      description: schema.groups.description,
      currency: schema.groups.currency,
      createdAt: schema.groups.createdAt,
      memberCount: sql<number>`COUNT(DISTINCT ${schema.groupMembers.id})`,
      expenseCount: sql<number>`COUNT(DISTINCT ${schema.expenses.id})`,
      totalExpenses: sql<number>`COALESCE(SUM(${schema.expenses.amount}), 0)`,
    })
    .from(schema.groups)
    .leftJoin(schema.groupMembers, eq(schema.groupMembers.groupId, schema.groups.id))
    .leftJoin(schema.expenses, eq(schema.expenses.groupId, schema.groups.id))
    .where(
      or(
        eq(schema.groups.creatorId, userId),
        eq(schema.groupMembers.userId, userId)
      )
    )
    .groupBy(schema.groups.id)
    .orderBy(desc(schema.groups.createdAt))
}
```

### Supabase Real-time Integration
```typescript
// lib/realtime.ts
import { createClient } from '@supabase/supabase-js'
import { RealtimeChannel } from '@supabase/supabase-js'

export class RealtimeService {
  private supabase: ReturnType<typeof createClient>
  private channels: Map<string, RealtimeChannel> = new Map()

  constructor() {
    this.supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  }

  subscribeToGroup(groupId: string, callback: (payload: any) => void) {
    const channel = this.supabase
      .channel(`group-${groupId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'expenses',
          filter: `group_id=eq.${groupId}`,
        },
        callback
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'expense_splits',
          filter: `expense_id=in.(${this.getExpenseIdsForGroup(groupId)})`,
        },
        callback
      )
      .subscribe()

    this.channels.set(groupId, channel)
    return channel
  }

  unsubscribeFromGroup(groupId: string) {
    const channel = this.channels.get(groupId)
    if (channel) {
      this.supabase.removeChannel(channel)
      this.channels.delete(groupId)
    }
  }

  private getExpenseIdsForGroup(groupId: string): string {
    // This would typically be implemented with a subquery
    // For now, return a placeholder
    return '(SELECT id FROM expenses WHERE group_id = $1)'
  }
}

export const realtimeService = new RealtimeService()
```

---

*This database schema document provides a comprehensive foundation for the Mame Split application. The schema should be reviewed and updated as the application requirements evolve.*