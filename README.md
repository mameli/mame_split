# Mame Split - Expense Tracker

> [!WARNING]  
> 🤖⚠️💩 AI Slop from Vibe Coding 🌀🙃🔥

Mame Split is a simple application for tracking shared expenses with friends and groups.

## Getting Started

### Prerequisites

- Node.js (version 18 or later)
- npm or yarn
- Supabase account

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up your environment variables:
   - Copy `.env.example` to `.env`
   - Update the values with your Supabase credentials

3. Create the database tables:
   ```bash
   npm run db:migrate
   ```

### Database Setup

The application uses Drizzle ORM with PostgreSQL via Supabase. To set up your database:

1. Create a Supabase project
2. Update your `.env` file with your Supabase credentials
3. Run the database setup script:
   ```bash
   npm run db:setup
   ```

Alternatively, you can use Drizzle Kit:
   ```bash
   npm run db:push
   ```

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Database Schema

The application uses the following tables:
- `users`: Stores user information
- `groups`: Expense groups
- `group_members`: Group membership information
- `expenses`: Individual expense records
- `expense_splits`: How expenses are split between members

### Available Scripts

- `npm run dev`: Run development server
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run db:migrate`: Run database migrations
- `npm run db:generate`: Generate Drizzle migrations
- `npm run db:push`: Push migrations to database
