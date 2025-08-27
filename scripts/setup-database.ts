import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function setupDatabase() {
  // Ensure DATABASE_URL is set
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL environment variable is not set');
    process.exit(1);
  }

  // Create a postgres client
  const client = postgres(databaseUrl, { max: 1 });
  
  try {
    // Create drizzle instance
    const db = drizzle(client);
    
    console.log('Setting up database tables...');
    
    // Create users table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        avatar_url TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    
    // Create groups table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS groups (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        creator_id TEXT NOT NULL REFERENCES users(id),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    
    // Create group_members table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS group_members (
        id TEXT PRIMARY KEY,
        group_id TEXT NOT NULL REFERENCES groups(id),
        user_id TEXT NOT NULL REFERENCES users(id),
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        joined_at TIMESTAMP DEFAULT NOW(),
        left_at TIMESTAMP
      );
    `);
    
    // Create expenses table
    await db.execute(`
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
    `);
    
    // Create expense_splits table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS expense_splits (
        id TEXT PRIMARY KEY,
        expense_id TEXT NOT NULL REFERENCES expenses(id),
        member_id TEXT NOT NULL REFERENCES users(id),
        amount DECIMAL(10,2) NOT NULL,
        is_equal_split BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    
    // Create indexes for better performance
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_groups_creator_id ON groups(creator_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_group_members_group_user ON group_members(group_id, user_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON group_members(user_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_expenses_group_id ON expenses(group_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_expenses_paid_by_id ON expenses(paid_by_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_expense_splits_expense_id ON expense_splits(expense_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_expense_splits_member_id ON expense_splits(member_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_expense_splits_expense_member ON expense_splits(expense_id, member_id);`);
    
    console.log('Database tables created successfully!');
    
  } catch (error) {
    console.error('Database setup failed:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

setupDatabase();