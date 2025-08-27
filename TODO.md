# TODO List - Mame Split Application

## Project Overview

Create a Splitwise-like application with Next.js 15, TypeScript, Supabase, and Drizzle ORM. Focus on progressive development in phases with core functionality only.

## Tech Stack

- **Frontend**: Next.js 15+ with TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **State Management**: Zustand
- **Database**: Supabase (PostgreSQL)
- **ORM**: Drizzle ORM
- **Form Validation**: Zod + React Hook Form
- **Authentication**: Supabase Auth (session isolation only)

## Development Phases

### Phase 1: Setup Base

- [ ] Initialize Next.js 15+ project with TypeScript
- [ ] Configure Tailwind CSS
- [ ] Install and configure shadcn/ui
- [ ] Create basic folder structure
- [ ] Configure ESLint and Prettier

### Phase 2: Core Features Implementation

- [ ] Create basic UI components with shadcn/ui
- [ ] Implement state management with Zustand
- [ ] Create TypeScript data models
- [ ] Configure Supabase connection
- [ ] Set up Supabase Auth (simple implementation)
- [ ] Implement API routes for groups
- [ ] Implement API routes for expenses

### Phase 3: Frontend Pages and Components

- [ ] Create main page with groups list
- [ ] Create form for new group (e.g., "Trip to Japan")
- [ ] Create group detail page
- [ ] Implement members management
- [ ] Create form for new expense
- [ ] Implement expense split logic (equal/custom: €10 split 5/5 or 7/3)
- [ ] Create balance display component
- [ ] Implement isolation between groups

### Phase 4: Testing & Optimization

- [ ] Add form validation with Zod
- [ ] Test basic functionality
- [ ] Final UI/UX optimization

## Key Features to Implement

### Core Functionality

- **Group Management**: Create groups with names like "Trip to Japan"
- **Member Management**: Add members to groups
- **Expense Tracking**: Add expenses with flexible split options
- **Balance Display**: View totals and calculate debts/credits
- **Group Isolation**: Complete separation between different groups

### Technical Requirements

- Single-user application (no notifications/emails)
- Progressive development approach
- Focus on simplicity and iterative implementation
- Clean separation of concerns
- Type-safe development with TypeScript

## Database Schema

### Core Tables:

- `users` - User accounts for session isolation
- `groups` - Expense groups (id, name, description, creator_id, created_at)
- `group_members` - Group members (id, name, email, group_id, joined_at)
- `expenses` - Individual expenses (id, title, amount, paid_by_id, group_id, date)
- `expense_splits` - How expenses are split between members (id, expense_id, member_id, amount)

## Development Approach

1. **Setup First**: Get basic Next.js + TypeScript + Tailwind working
2. **UI Components**: Add shadcn/ui components and styling
3. **Core Logic**: Implement main functionality (groups, expenses, splits)
4. **Database Integration**: Connect to Supabase with Drizzle ORM
5. **Testing & Polish**: Add validation and final optimizations

## Step-by-Step Implementation

### Phase 1: Setup

1. Initialize Next.js 15+ with TypeScript
2. Install and configure Tailwind CSS
3. Install and configure shadcn/ui
4. Set up basic folder structure
5. Configure ESLint and Prettier

### Phase 2: Core Components

1. Create basic UI components (Button, Input, Card, Form)
2. Set up Zustand for state management
3. Define TypeScript interfaces for data models
4. Configure Supabase client
5. Set up Supabase Auth (login/register components)
6. Create basic API routes structure

### Phase 3: Main Features

1. Create groups list page
2. Implement group creation form
3. Create group detail page
4. Add members management
5. Implement expense creation
6. Add expense split logic (equal/custom)
7. Create balance calculation and display
8. Ensure group isolation

### Phase 4: Polish

1. Add Zod form validation
2. Test all functionality
3. Optimize UI/UX
4. Add error handling

## Testing Checklist

### Basic Setup Testing

- [ ] Next.js project starts correctly
- [ ] TypeScript compilation works
- [ ] Tailwind CSS styles apply
- [ ] shadcn/ui components render
- [ ] Supabase Auth setup works
- [ ] User registration/login functionality

### Core Features Testing

- [ ] Create new group
- [ ] View groups list
- [ ] Navigate to group detail
- [ ] Add new member
- [ ] Add new expense
- [ ] Test expense splitting (equal/custom)
- [ ] View balance/debts
- [ ] Group isolation works

### Integration Testing

- [ ] API routes work correctly
- [ ] Database operations succeed
- [ ] State management updates UI
- [ ] Form validation works

## Environment Variables Needed

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## Scripts to Add

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "type-check": "tsc --noEmit",
  "db:generate": "drizzle-kit generate",
  "db:migrate": "drizzle-kit migrate",
  "db:seed": "tsx prisma/seed.ts",
  "db:studio": "drizzle-kit studio"
}
```

## Authentication Implementation Notes

### Supabase Auth Setup

1. **Install Dependencies**: `@supabase/auth-helpers-nextjs`
2. **Create Auth Components**: Login and register forms
3. **Set up Auth Provider**: Configure Supabase Auth provider
4. **Protected Routes**: Create middleware for route protection
5. **Session Management**: Handle user sessions and logout

### Key Auth Features to Implement

- [ ] Email/password registration
- [ ] Email/password login
- [ ] Session persistence
- [ ] Protected route middleware
- [ ] User logout functionality
- [ ] Auth state management

### Auth Testing Checklist

- [ ] User can register with email/password
- [ ] User can login with valid credentials
- [ ] Invalid login attempts are handled properly
- [ ] Session persists across page refreshes
- [ ] Protected routes redirect unauthenticated users
- [ ] Logout clears session properly
- [ ] Error messages are user-friendly

## Notes

- Focus on progressive development - test each phase before moving to next
- Keep the application simple and focused on core functionality
- Ensure proper TypeScript typing throughout
- Use shadcn/ui for consistent design system
- Implement proper error handling and loading states
- Make sure group isolation is properly implemented
- Start with simple auth and build up as needed
