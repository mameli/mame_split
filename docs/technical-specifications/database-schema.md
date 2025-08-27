# Database Schema - Mame Split Application

This document outlines the database schema for the Mame Split expense tracking application using Drizzle ORM with PostgreSQL via Supabase.

## 📊 Database Overview

### Database Provider

- **PostgreSQL** (hosted on Supabase)
- **Drizzle ORM** for type-safe database operations
- **Supabase Auth** for user authentication (session isolation only)

### Key Design Principles

- **User Authentication**: Only for session isolation between users
- **Group Members**: Non-authenticated users can be added to groups with name/email
- **Essential Model**: 5 tables focused on core functionality
- **Core Features**: Groups, expenses, splits, and balances only

### Connection Configuration

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const client = createClient(supabaseUrl, supabaseKey);

// For Drizzle ORM
const connectionString = process.env.DATABASE_URL!;
const sql = postgres(connectionString);
export const db = drizzle(sql, { schema });

// For Supabase client operations
export const supabase = client;
```

## 🗄️ Database Schema

### Users Table

Stores user information for session isolation. Members don't need to be authenticated users.

```typescript
// schema.ts
import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';

export const users = pgTable('users', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
```

### Groups Table

Main entity for expense groups. Each group belongs to one user for isolation.

```typescript
export const groups = pgTable('groups', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  name: text('name').notNull(),
  description: text('description'),
  currency: text('currency').notNull().default('EUR'),
  creatorId: text('creator_id')
    .notNull()
    .references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
```

### Group Members Table

Manages group membership. Members can be non-authenticated users with just name/email.

```typescript
export const groupMembers = pgTable('group_members', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  groupId: text('group_id')
    .notNull()
    .references(() => groups.id, { onDelete: 'cascade' }),
  name: text('name').notNull(), // Member name (not necessarily an authenticated user)
  email: text('email').notNull(), // Member email
  joinedAt: timestamp('joined_at').defaultNow().notNull(),
});
```

### Expenses Table

Stores individual expense records. Paid by group members, not necessarily authenticated users.

```typescript
export const expenses = pgTable('expenses', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  groupId: text('group_id')
    .notNull()
    .references(() => groups.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  currency: text('currency').notNull().default('EUR'),
  paidById: text('paid_by_id')
    .notNull()
    .references(() => groupMembers.id),
  date: timestamp('date').defaultNow().notNull(),
});
```

### Expense Splits Table

Manages how expenses are split between group members. Simplified with single amount field.

```typescript
export const expenseSplits = pgTable('expense_splits', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => createId()),
  expenseId: text('expense_id')
    .notNull()
    .references(() => expenses.id, { onDelete: 'cascade' }),
  memberId: text('member_id')
    .notNull()
    .references(() => groupMembers.id, { onDelete: 'cascade' }),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(), // Single amount field instead of amountOwed + amountPaid
});
```

## 🔗 Database Relationships

### Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ GROUPS : creates
    USERS ||--o{ GROUP_MEMBERS : creator_of
    GROUPS ||--o{ GROUP_MEMBERS : has
    GROUPS ||--o{ EXPENSES : contains
    GROUP_MEMBERS ||--o{ EXPENSES : paid_by
    EXPENSES ||--o{ EXPENSE_SPLITS : split_between
    GROUP_MEMBERS ||--o{ EXPENSE_SPLITS : owes_for

    USERS {
        text id PK
        text email
        text name
        timestamp created_at
    }

    GROUPS {
        text id PK
        text name
        text description
        text currency
        text creator_id FK
        timestamp created_at
    }

    GROUP_MEMBERS {
        text id PK
        text group_id FK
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
    }

    EXPENSE_SPLITS {
        text id PK
        text expense_id FK
        text member_id FK
        decimal amount
    }
```

### Foreign Key Relationships

```typescript
// Groups -> Users (creator)
groups.creatorId -> users.id

// GroupMembers -> Groups
groupMembers.groupId -> groups.id

// Expenses -> Groups
expenses.groupId -> groups.id

// Expenses -> GroupMembers (paid by)
expenses.paidById -> groupMembers.id

// ExpenseSplits -> Expenses
expenseSplits.expenseId -> expenses.id

// ExpenseSplits -> GroupMembers
expenseSplits.memberId -> groupMembers.id
```

## 📝 Database Indexes

### Performance Indexes

````sql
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

### Essential Performance Indexes (Simplified)
```sql
-- Core indexes for essential operations
CREATE INDEX idx_groups_creator_id ON groups(creator_id);
CREATE INDEX idx_groups_created_at ON groups(created_at DESC);

-- Group membership indexes
CREATE INDEX idx_group_members_group_id ON group_members(group_id);

-- Expense indexes for performance
CREATE INDEX idx_expenses_group_date ON expenses(group_id, date DESC);
CREATE INDEX idx_expenses_paid_by_id ON expenses(paid_by_id);

-- Expense splits indexes for balance calculations
CREATE INDEX idx_expense_splits_member_expense ON expense_splits(member_id, expense_id);
````

### Note on Indexes

- Essential indexes for core operations (5 indexes)
- No full-text search indexes (not needed for core app)
- Focus on core query patterns: group filtering, expense listing, balance calculations

## 🔄 Database Views (Simplified)

### Group Balances View

```sql
CREATE MATERIALIZED VIEW group_balances AS
SELECT
  g.id as group_id,
  g.name as group_name,
  gm.id as member_id,
  gm.name as member_name,
  gm.email as member_email,
  COALESCE(
    (SELECT SUM(e.amount)
     FROM expenses e
     WHERE e.group_id = g.id AND e.paid_by_id = gm.id) -
    (SELECT COALESCE(SUM(ps.amount), 0)
     FROM expense_splits ps
     JOIN expenses e ON ps.expense_id = e.id
     WHERE e.group_id = g.id AND ps.member_id = gm.id),
    0
  ) as balance,
  COALESCE(
    (SELECT SUM(e.amount)
     FROM expenses e
     WHERE e.group_id = g.id AND e.paid_by_id = gm.id),
    0
  ) as total_paid,
  COALESCE(
    (SELECT SUM(ps.amount)
     FROM expense_splits ps
     JOIN expenses e ON ps.expense_id = e.id
     WHERE e.group_id = g.id AND ps.member_id = gm.id),
    0
  ) as total_owed
FROM groups g
JOIN group_members gm ON g.id = gm.group_id;

-- Index for the view
CREATE INDEX idx_group_balances_group_member ON group_balances(group_id, member_id);
```

### Note on Views

- Balance calculation using single `amount` field
- Core balance tracking without complex settlements
- Focus on essential balance calculations only

## 🛠️ Database Migrations

### Migration Structure

```typescript
// migrations/001_initial_schema.ts
import { sql } from 'drizzle-orm';
import { pgTable, text, timestamp, uuid, decimal } from 'drizzle-orm/pg-core';

export const migrations = {
  up: async (db: any) => {
    await sql`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
      CREATE EXTENSION IF NOT EXISTS "pg_trgm";
    `;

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
    `);

    // Create other tables...
  },

  down: async (db: any) => {
    // Drop tables in reverse order
    await db.execute('DROP TABLE IF EXISTS expense_splits CASCADE;');
    await db.execute('DROP TABLE IF EXISTS expenses CASCADE;');
    await db.execute('DROP TABLE IF EXISTS group_members CASCADE;');
    await db.execute('DROP TABLE IF EXISTS groups CASCADE;');
    await db.execute('DROP TABLE IF EXISTS users CASCADE;');
  },
};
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

````sql
-- Enable RLS on essential tables
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_splits ENABLE ROW LEVEL SECURITY;

-- Simplified policies for user isolation
CREATE POLICY "Users can view their groups" ON groups
  FOR SELECT USING (creator_id = auth.uid());

CREATE POLICY "Users can create groups" ON groups
  FOR INSERT WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Users can view expenses in their groups" ON expenses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM groups
      WHERE groups.id = expenses.group_id
      AND groups.creator_id = auth.uid()
    )
  );

CREATE POLICY "Users can create expenses in their groups" ON expenses
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM groups
      WHERE groups.id = expenses.group_id
      AND groups.creator_id = auth.uid()
    )
  );

-- Note: Membership policies simplified since members don't need to be authenticated
-- Group members are added by group creators and don't need their own authentication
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
````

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
    params: [userId, userId, groupId, userId, userId],
  });

  return result[0];
}
```

### Connection Pooling

```typescript
// lib/database.ts
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';

// Create connection pool
const connectionString = process.env.DATABASE_URL!;
const sql = postgres(connectionString, {
  max: 10, // Maximum number of connections in the pool
  idle_timeout: 20, // Close connections after 20 seconds of inactivity
  connect_timeout: 10, // Timeout for establishing a connection
  prepare: false, // Disable prepared statements for connection pooling
});

export const db = drizzle(sql, { schema });

// Health check function
export async function checkDatabaseHealth() {
  try {
    await sql`SELECT 1`;
    return { status: 'healthy', timestamp: new Date().toISOString() };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString(),
    };
  }
}
```

## 🔧 Database Integration Points

### Drizzle ORM Integration

```typescript
// lib/db.ts
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);

export const db = drizzle(client, {
  schema,
  logger: process.env.NODE_ENV === 'development',
});

// Helper functions for common operations
export async function findUserById(id: string) {
  return db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);
}

export async function findUserByEmail(email: string) {
  return db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
}

export async function createGroup(data: typeof schema.groups.$inferInsert) {
  return db.insert(schema.groups).values(data).returning();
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
    .where(or(eq(schema.groups.creatorId, userId), eq(schema.groupMembers.userId, userId)))
    .groupBy(schema.groups.id)
    .orderBy(desc(schema.groups.createdAt));
}
```

---

_This database schema document provides a comprehensive foundation for the Mame Split application. The schema should be reviewed and updated as the application requirements evolve._
