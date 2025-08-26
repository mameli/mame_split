# MameSplit - Split Expenses Easily

A simple web app to split expenses in groups, built with Next.js 14, Supabase, and Drizzle ORM.

## Features

- GitHub OAuth login
- Create/join groups
- Add expenses with equal or custom splitting
- View per-user balances and suggested settlements
- Recurring expenses (daily/weekly/monthly) auto-inserted in a group
- Deployable on Vercel + Supabase

## Tech Stack

- **Frontend**: Next.js 14 App Router, TypeScript, React Server Components
- **UI**: shadcn/ui + Tailwind CSS (dark mode support)
- **Forms**: react-hook-form + zod resolver
- **Database**: Supabase Postgres + RLS, Drizzle ORM
- **Auth**: Supabase Auth (GitHub OAuth)
- **Jobs**: Supabase pg_cron
- **Testing**: Vitest (logic), Playwright (e2e)

## Prerequisites

1. Create a Supabase project at [https://supabase.com/](https://supabase.com/)
2. Get your project's URL and API keys from the Supabase dashboard:
   - Project URL: Settings > API > Project URL
   - Anonymous Key: Settings > API > Project API Keys > anon public
   - Service Role Key: Settings > API > Project API Keys > service_role (secret)
3. Enable GitHub OAuth in Supabase Auth settings
4. Enable pg_cron extension in your Supabase project

## Setup

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd mamesplit
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your Supabase credentials
   ```

## Database Setup

1. Run Drizzle migrations:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

2. Run raw SQL migrations in order:
   - `drizzle/001_init_schema.sql`
   - `drizzle/002_group_balances_view.sql`
   - `drizzle/003_recurring_functions.sql`
   - `drizzle/004_rls_policies.sql`
   - `drizzle/005_pg_cron_job.sql`

## Enable pg_cron

In your Supabase SQL editor, run:
```sql
-- Enable pg_cron extension (requires admin privileges)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Grant cron access to your user
SELECT cron.schedule(
  'recurring-expenses-5m',
  '*/5 * * * *',
  $$SELECT public.run_recurring_rules();$$
);
```

## Optional Vercel Cron Setup

Add to your `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/recurring/run",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

## Development

Start the development server:
```bash
npm run dev
```

The application will be available at http://localhost:3000

Note: On first run, you'll need to:
1. Create a Supabase project
2. Update your `.env.local` file with your Supabase credentials
3. Run the database migrations

## Deployment

1. Deploy to Vercel:
   ```bash
   vercel
   ```

2. Set environment variables in Vercel project settings

## Testing

Run unit tests:
```bash
npm run test
```

Run e2e tests:
```bash
npm run test:e2e
```

## Project Structure

```
├── app/                    # Next.js 14 app router
│   ├── (auth)/            # Authentication routes
│   ├── (dashboard)/       # Protected dashboard routes
│   ├── api/               # API routes
│   └── layout.tsx         # Root layout
├── components/            # Reusable UI components
├── lib/                   # Business logic and utilities
│   ├── db/                # Database schema and queries
│   └── supabase/          # Supabase client helpers
├── drizzle/               # Database migrations
└── public/                # Static assets
```

## Runbook

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

### 3. Database setup
1. Run Drizzle migrations:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

2. Run raw SQL migrations in order:
   - `drizzle/001_init_schema.sql`
   - `drizzle/002_group_balances_view.sql`
   - `drizzle/003_recurring_functions.sql`
   - `drizzle/004_rls_policies.sql`
   - `drizzle/005_pg_cron_job.sql`

### 4. Set up Supabase Auth with GitHub
1. In your Supabase project, go to Authentication > Settings
2. Enable GitHub as an auth provider
3. Configure the GitHub OAuth app with your credentials

### 5. Start development server
```bash
npm run dev
```

### 6. Deploy to Vercel
1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Deploy:
   ```bash
   vercel
   ```

3. Set environment variables in Vercel project settings

### 7. Enable pg_cron in Supabase
In your Supabase SQL editor, run:
```sql
-- Enable pg_cron extension (requires admin privileges)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Grant cron access to your user
SELECT cron.schedule(
  'recurring-expenses-5m',
  '*/5 * * * *',
  $$SELECT public.run_recurring_rules();$$
);
```

## License

Apache 2.0