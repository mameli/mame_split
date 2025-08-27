# Technical Specifications - Mame Split Application

This directory contains detailed technical specifications for the Mame Split expense tracking application, including API design, database schema, component architecture, and implementation details.

## 📁 Directory Structure

```
docs/technical-specifications/
├── README.md                    # This file - technical overview
├── api-design.md               # API endpoints and request/response formats
├── database-schema.md          # Database schema with Drizzle ORM
├── component-architecture.md   # React component hierarchy and patterns
├── state-management.md         # Zustand store structure and patterns
├── authentication.md           # Supabase Auth implementation details
├── error-handling.md           # Error handling strategies and patterns
├── performance-optimization.md # Performance considerations and optimizations
├── security.md                # Security implementation and best practices
└── deployment.md              # Deployment configuration and strategies
```

## 🎯 Quick Navigation

### For Backend Developers

1. **Start with**: [API Design](./api-design.md) - RESTful API structure
2. **Then read**: [Database Schema](./database-schema.md) - Data models and relationships
3. **Finally**: [Authentication](./authentication.md) - Supabase Auth implementation

### For Frontend Developers

1. **Start with**: [Component Architecture](./component-architecture.md) - React patterns
2. **Then read**: [State Management](./state-management.md) - Zustand implementation
3. **Finally**: [Error Handling](./error-handling.md) - Frontend error strategies

### For Full-Stack Developers

1. **Start with**: [API Design](./api-design.md) - Backend structure
2. **Then**: [Component Architecture](./component-architecture.md) - Frontend structure
3. **Finally**: [Integration Points](./database-schema.md#integration-points) - How they connect

### For DevOps/Infrastructure

1. **Start with**: [Deployment](./deployment.md) - Configuration and strategies
2. **Then**: [Performance Optimization](./performance-optimization.md) - Scaling considerations
3. **Finally**: [Security](./security.md) - Implementation details

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│                 │    │                 │    │                 │
│ Next.js 15      │◄──►│ Next.js API     │◄──►│ PostgreSQL      │
│ TypeScript      │    │ Routes          │    │ Supabase        │
│ Tailwind CSS    │    │ Supabase Auth   │    │ Drizzle ORM     │
│ shadcn/ui       │    │                 │    │                 │
│ Zustand         │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Data Flow

1. **User Input** → **React Components** → **Zustand Store**
2. **State Changes** → **API Routes** → **Supabase Operations**
3. **Database Updates** → **Real-time Subscriptions** → **UI Updates**
4. **Error Handling** → **User Feedback** → **State Recovery**

## 📊 Technology Stack

### Frontend Technologies

- **Next.js 15**: React framework with App Router
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Component library for consistent UI
- **Zustand**: Lightweight state management
- **React Hook Form**: Performant form library
- **Zod**: Schema validation

### Backend Technologies

- **Next.js API Routes**: Serverless functions
- **Supabase**: Backend-as-a-service
- **Drizzle ORM**: Type-safe database operations
- **Zod**: Input validation
- **Resend**: Email service (optional)

### Development Tools

- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Husky**: Git hooks
- **Playwright**: E2E testing

## 🚀 Implementation Standards

### Code Organization

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── groups/            # Group-related pages
│   ├── expenses/          # Expense-related pages
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── forms/            # Form components
│   ├── layout/           # Layout components
│   └── features/         # Feature-specific components
├── lib/                   # Utility functions
│   ├── supabase.ts       # Supabase client
│   ├── utils.ts          # General utilities
│   └── validations.ts    # Zod schemas
├── stores/               # Zustand stores
│   ├── auth.ts           # Authentication state
│   ├── groups.ts         # Groups state
│   ├── expenses.ts       # Expenses state
│   └── ui.ts             # UI state
├── types/                # TypeScript definitions
│   ├── auth.ts           # Auth types
│   ├── groups.ts         # Group types
│   ├── expenses.ts       # Expense types
│   └── api.ts            # API types
└── hooks/                # Custom React hooks
    ├── useAuth.ts        # Authentication hook
    ├── useGroups.ts      # Groups hook
    ├── useExpenses.ts    # Expenses hook
    └── useSupabase.ts    # Supabase hook
```

### Naming Conventions

- **Files**: kebab-case (e.g., `user-profile.tsx`)
- **Components**: PascalCase (e.g., `UserProfile`)
- **Functions**: camelCase (e.g., `getUserProfile`)
- **Constants**: SCREAMING_SNAKE_CASE (e.g., `API_BASE_URL`)
- **Types**: PascalCase (e.g., `UserProfile`)

### Code Style

- **TypeScript**: Strict mode enabled
- **ESLint**: Next.js recommended rules
- **Prettier**: Consistent formatting
- **Import sorting**: Alphabetical order
- **Component structure**: Follow established patterns

## 🔧 Configuration Files

### Environment Variables

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
```

### TypeScript Configuration

```json
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### Tailwind Configuration

```javascript
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        // ... other color definitions
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
```

## 📱 Responsive Design Guidelines

### Breakpoints

```css
/* Tailwind CSS breakpoints */
sm: 640px  /* Small devices */
md: 768px  /* Medium devices */
lg: 1024px /* Large devices */
xl: 1280px /* Extra large devices */
2xl: 1536px /* 2X large devices */
```

### Mobile-First Approach

1. **Design for mobile first** (sm breakpoint)
2. **Enhance for larger screens** (md, lg, xl, 2xl)
3. **Use responsive utilities**:
   ```jsx
   <div className="p-4 sm:p-6 md:p-8">{/* Responsive padding */}</div>
   ```

### Touch-Friendly Interactions

- Minimum tap target: 44x44 pixels
- Adequate spacing between interactive elements
- Support for swipe gestures
- Large, accessible buttons

## 🔒 Security Implementation

### Authentication Flow

1. **User registration/login** via Supabase Auth
2. **JWT token** management for session persistence
3. **Protected routes** with middleware
4. **Role-based access control** (future enhancement)

### Data Security

- **Input validation** with Zod schemas
- **SQL injection prevention** with Drizzle ORM
- **XSS protection** through React's built-in protections
- **Secure storage** of sensitive data

### Privacy Considerations

- **User data isolation** between groups
- **Minimal data collection**
- **GDPR compliance** considerations
- **Privacy-first design**

## 📊 Performance Optimization

### Frontend Optimizations

- **Code splitting** with Next.js dynamic imports
- **Image optimization** with Next.js Image component
- **Bundle analysis** with webpack-bundle-analyzer
- **Lazy loading** of components and routes

### Backend Optimizations

- **Database indexing** for frequently queried fields
- **Caching strategies** with Redis (future enhancement)
- **API response optimization**
- **Real-time subscriptions** with Supabase

### Monitoring & Analytics

- **Performance metrics** tracking
- **Error monitoring** with Sentry (optional)
- **User behavior analytics**
- **A/B testing** capabilities

## 🚀 Deployment Configuration

### Development Environment

```bash
# Local development
npm run dev
# Access at http://localhost:3000
```

### Production Deployment

```bash
# Build for production
npm run build
# Start production server
npm start
```

### Environment-Specific Configuration

- **Development**: Local Supabase instance
- **Staging**: Staging Supabase project
- **Production**: Production Supabase project

## 🤝 Integration Points

### Third-Party Services

- **Supabase**: Authentication and database
- **Resend**: Email notifications (optional)
- **Stripe**: Payment processing (future enhancement)

### External APIs

- **Supabase REST API**: CRUD operations
- **Supabase Realtime API**: Live updates
- **Supabase Storage API**: File uploads

## 📈 Testing Strategy

### Unit Testing

- **Jest**: Testing framework
- **React Testing Library**: Component testing
- **Coverage reporting**

### Integration Testing

- **Playwright**: E2E testing
- **API testing** with Supabase mocks
- **Database testing** with test containers

### Testing Guidelines

- **Test coverage**: Minimum 80%
- **Test organization**: Group by feature
- **Test naming**: Descriptive and consistent
- **Mocking**: External dependencies mocked

## 📝 Documentation Standards

### Code Documentation

- **JSDoc comments** for functions and classes
- **TypeScript types** for all data structures
- **README files** for each major component
- **API documentation** for all endpoints

### Technical Documentation

- **Architecture diagrams** (in parent directory)
- **Data flow documentation**
- **Deployment guides**
- **Troubleshooting guides**

## 🔧 Development Workflow

### Git Workflow

1. **Feature branches** from `main`
2. **Pull requests** for code review
3. **Automated testing** on CI/CD
4. **Semantic versioning** for releases

### Code Review Process

- **Peer review** for all changes
- **Automated checks** for code quality
- **Documentation updates** where necessary
- **Testing requirements** verification

## 📞 Support & Maintenance

### Getting Help

1. **Documentation**: Review existing specs
2. **GitHub issues**: Report bugs or request features
3. **Team communication**: Internal channels for questions

### Maintenance Tasks

- **Regular updates**: Dependencies and security patches
- **Performance monitoring**: Track and optimize
- **User feedback**: Implement improvements
- **Documentation updates**: Keep current with code changes

---

_This technical documentation is part of the Mame Split project and should be maintained alongside the codebase. Regular updates are required as the system evolves._
