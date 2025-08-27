# Mame Split

A Splitwise-like application built with Next.js 15, TypeScript, Tailwind CSS, and Supabase.

## Project Overview

This is a progressive development project focused on creating a core expense splitting application. The app will be developed in phases, starting with basic setup and gradually adding essential features.

## Tech Stack

- **Frontend**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **State Management**: Zustand
- **Database**: Supabase (PostgreSQL)
- **ORM**: Drizzle ORM
- **Form Validation**: Zod + React Hook Form
- **Authentication**: Supabase Auth (session isolation only)

## Development Phases

### Phase 1: Setup Base
- [ ] Create Next.js 15+ project with TypeScript
- [ ] Configure Tailwind CSS
- [ ] Install and configure shadcn/ui
- [ ] Create basic folder structure
- [ ] Configure ESLint and Prettier

### Phase 2: Core Features
- [ ] Create basic UI components with shadcn/ui
- [ ] Implement state management with Zustand
- [ ] Create TypeScript data models
- [ ] Configure Supabase connection
- [ ] Implement API routes for groups
- [ ] Implement API routes for expenses

### Phase 3: Frontend Implementation
- [ ] Create main page with groups list
- [ ] Create form for new group
- [ ] Create group detail page
- [ ] Implement members management
- [ ] Create form for new expense
- [ ] Implement expense split logic
- [ ] Create balance display component
- [ ] Implement isolation between groups

### Phase 4: Testing & Optimization
- [ ] Add form validation with Zod
- [ ] Test basic functionality
- [ ] Final UI/UX optimization

## Key Features

### Core Functionality
- **Group Management**: Create groups (e.g., "Trip to Japan")
- **Member Management**: Add members to groups with name/email
- **Expense Tracking**: Add expenses with equal/custom split (e.g., €10 split 5/5 or 7/3)
- **Balance Display**: View totals and calculate debts/credits
- **Group Isolation**: Complete separation between different groups

### Technical Requirements
- Single-user application (no notifications/emails)
- Progressive development approach
- Focus on core functionality and iterative implementation
- Clean separation of concerns
- Type-safe development with TypeScript
- Session-based authentication only

## Getting Started

### Prerequisites
- Node.js 22 or higher
- npm
- Supabase account (free tier available)

### Installation
1. Install dependencies:
```bash
npm install
# or
pnpm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   ├── groups/            # Group pages
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── forms/            # Form components
│   └── layout/           # Layout components
├── lib/                  # Utility functions
├── stores/              # Zustand state stores
├── types/               # TypeScript type definitions
└── utils/               # Helper functions
```

## Development Approach

This project follows an incremental development approach:

1. **Setup First**: Get the basic Next.js + TypeScript + Tailwind setup working
2. **UI Components**: Add shadcn/ui components and basic styling
3. **Core Logic**: Implement the main functionality (groups, expenses, splits)
4. **Database Integration**: Connect to Supabase and implement data persistence
5. **Testing & Polish**: Add validation, testing, and final optimizations

## Authentication

The application uses Supabase Auth for session isolation:

- **User Registration/Login**: Email/password authentication
- **Session Management**: JWT-based sessions with automatic refresh
- **Protected Routes**: Middleware to protect authenticated routes
- **Session Isolation**: Authentication for user data separation only

### Auth Setup
1. Configure Supabase Auth in your project dashboard
2. Set up authentication providers (email/password)
3. Configure user confirmation settings
4. Set up password recovery (optional)

### Auth Flow
1. User signs up or logs in
2. Session is created and stored
3. Protected routes check for valid session
4. User can be logged out to clear session

## Database Schema

The application uses the following core tables:

- `users` - User accounts for session isolation
- `groups` - Expense groups (name, description, creator_id, created_at)
- `group_members` - Group members (name, email, group_id, joined_at)
- `expenses` - Individual expenses (title, amount, paid_by_id, group_id, date)
- `expense_splits` - How expenses are split between members (expense_id, member_id, amount)

## Contributing

This is a progressive learning project. Each phase should be tested and working before moving to the next.

## License

This project is licensed under the MIT License.