# Mame Split

A Splitwise-like application built with Next.js 15, TypeScript, Tailwind CSS, and Supabase.

## 📖 Documentation Overview

Welcome to the comprehensive documentation for the Mame Split expense tracking application. This documentation covers the project overview, technical architecture, implementation details, and user flow.

## 📁 Documentation Structure

```
docs/
├── README.md                    # This file - documentation overview
├── user-flow-diagram.md        # Comprehensive user flow with Mermaid diagrams
├── mermaid-diagram.puml        # PlantUML sequence diagram
├── flow-diagrams.md            # Collection of flow diagrams and usage guide
└── technical-specifications/   # Additional technical documentation
```

## 🎯 Quick Navigation

### For New Developers

1. **Start with**: [User Flow Diagram](./docs/user-flow-diagram.md) - Understand the complete user journey
2. **Then read**: [Flow Diagrams Guide](./docs/flow-diagrams.md) - Learn how to use and create diagrams
3. **Finally**: [Technical Specifications](./docs/technical-specifications/) - Implementation details

### For Stakeholders

1. **Start with**: [User Flow Diagram](./docs/user-flow-diagram.md) - High-level user journey
2. **Then**: [Progressive Development Phases](./docs/user-flow-diagram.md#progressive-development-phases) - Implementation roadmap

### For Designers

1. **Start with**: [User Flow Diagram](./docs/user-flow-diagram.md) - User interactions and flows
2. **Then**: [Responsive Design Considerations](./docs/user-flow-diagram.md#responsive-design-considerations) - Multi-device support

## 📊 Key Diagrams Overview

### 1. Main User Flow Diagram

- **File**: `docs/user-flow-diagram.md`
- **Format**: Mermaid diagrams in Markdown
- **Coverage**: Complete user journey from authentication to core features
- **Features**:
  - Tech stack integration
  - Error handling and loading states
  - Responsive design considerations
  - Progressive development phases

### 2. PlantUML Sequence Diagram

- **File**: `docs/mermaid-diagram.puml`
- **Format**: PlantUML syntax
- **Focus**: Detailed user interactions and system responses
- **Features**:
  - Color-coded elements (actions, responses, errors, loading)
  - Decision points and branching logic
  - Multi-device support considerations

### 3. Flow Diagrams Collection

- **File**: `docs/flow-diagrams.md`
- **Purpose**: Usage guide and additional diagram examples
- **Content**:
  - How to use existing diagrams
  - Best practices for creating new diagrams
  - Troubleshooting common issues

## 🚀 Getting Started

### Prerequisites

- Node.js 22 or higher
- npm
- Supabase account (free tier available)
- Basic understanding of Next.js and TypeScript
- Familiarity with Mermaid and/or PlantUML (helpful but not required)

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

### Viewing Diagrams

1. **Online**: Use GitHub/GitLab's built-in Mermaid renderer
2. **Local**: Use VS Code with Mermaid/PlantUML extensions
3. **Tools**:
   - [Mermaid Live Editor](https://mermaid.live/)
   - [PlantUML Online Server](https://www.plantuml.com/plantuml/uml/SyfFKj2rKt3CoKnELR1Io4ZDoSa70000)

### Creating Custom Diagrams

1. **Choose the right tool**:
   - Use Mermaid for simple flows and charts
   - Use PlantUML for complex UML diagrams
2. **Follow the guidelines** in `docs/flow-diagrams.md`
3. **Test your diagrams** before committing
4. **Update this README** when adding new documentation

## 🏗️ Architecture Overview

### Tech Stack Integration

The documentation shows how all technologies work together:

- **Next.js 15**: Frontend framework with App Router
- **TypeScript**: Type safety throughout the application
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Component library for consistent UI
- **Zustand**: Client-side state management
- **Supabase**: Backend-as-a-service (Auth + Database)
- **Drizzle ORM**: Type-safe database operations
- **Zod**: Schema validation and type inference

### Data Flow

1. **User Input** → **Form Validation (Zod)** → **State Management (Zustand)**
2. **State Changes** → **API Routes (Next.js)** → **Supabase Database**
3. **Database Updates** → **Real-time Subscriptions** → **UI Updates**
4. **Error Handling** → **User Feedback** → **State Recovery**

## 📈 Development Phases

### Phase 1: Setup Base ✅

- [x] Create Next.js 15+ project with TypeScript
- [x] Configure Tailwind CSS
- [x] Install and configure shadcn/ui
- [x] Create basic folder structure
- [x] Configure ESLint and Prettier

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

## 🔧 Implementation Guidelines

### Code Organization

```
src/
├── app/                    # Next.js App Router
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

### Component Patterns

- **Server Components**: For static content and data fetching
- **Client Components**: For interactive elements and state
- **Custom Hooks**: For reusable logic
- **Higher-Order Components**: For cross-cutting concerns

### State Management

- **Global State**: User authentication, app configuration
- **Local State**: Form data, UI interactions
- **Derived State**: Calculated values, filtered data

## 🎨 Design System

### UI Components

- Built with shadcn/ui for consistency
- Customizable through Tailwind CSS
- Accessible by default
- Responsive design principles

### Color Scheme

- **Primary**: Blue tones for actions and important elements
- **Secondary**: Gray tones for backgrounds and borders
- **Success**: Green for positive feedback
- **Error**: Red for error states
- **Warning**: Orange for cautionary messages

### Typography

- **Headings**: Large, bold for hierarchy
- **Body**: Regular weight for readability
- **Small**: Lighter weight for secondary information

## 🌐 Responsive Design

### Breakpoints

- **Mobile**: < 768px (optimized for touch)
- **Tablet**: 768px - 1024px (enhanced layouts)
- **Desktop**: > 1024px (full features)

### Design Principles

- **Mobile-first**: Build for mobile first, then enhance
- **Progressive enhancement**: Basic functionality works everywhere
- **Touch-friendly**: Large tap targets and gesture support
- **Accessibility**: WCAG 2.1 AA compliant

## 🔒 Security Considerations

### Authentication

- Supabase Auth for secure user management
- JWT tokens for session management
- Protected routes for sensitive operations
- Password best practices enforced

### Data Security

- Input validation with Zod
- SQL injection prevention with Drizzle ORM
- XSS protection through React's built-in protections
- Secure storage of sensitive data

### Privacy

- User data isolation between groups
- Minimal data collection
- GDPR compliance considerations
- Privacy-first design

## 📱 Mobile Considerations

### Performance

- Optimized bundle sizes
- Lazy loading of components
- Image optimization
- Caching strategies

### User Experience

- Swipe gestures for navigation
- Pull-to-refresh functionality
- Offline capability with local storage
- Fast loading times

## 🔄 Integration Points

### Third-Party Services

- **Supabase**: Authentication and database
- **Stripe**: Payment processing (future enhancement)
- **Email Services**: Notifications (future enhancement)

### APIs

- **RESTful API**: CRUD operations for groups and expenses
- **Real-time API**: Live updates using Supabase subscriptions
- **File Upload**: Receipt storage and management

## 📊 Analytics & Monitoring

### Performance Metrics

- Page load times
- API response times
- Error rates
- User engagement

### User Behavior

- Feature usage patterns
- Drop-off points
- Navigation flows
- Error tracking

## 🚀 Deployment

### Environment Setup

- Development: Local development environment
- Staging: Pre-production testing
- Production: Live application

### CI/CD Pipeline

- Automated testing
- Code quality checks
- Security scanning
- Deployment automation

## 🤝 Contributing

### Documentation Standards

- Keep diagrams up-to-date with code changes
- Use consistent formatting and naming conventions
- Include examples and use cases
- Maintain version history

### Code Quality

- Follow TypeScript best practices
- Write comprehensive tests
- Document complex logic
- Review and refactor regularly

## 📞 Support

### Getting Help

1. **Start with**: Review existing documentation
2. **Then check**: GitHub issues and discussions
3. **Finally ask**: Team members or maintainers

### Reporting Issues

- Use GitHub issue templates
- Provide reproduction steps
- Include relevant screenshots or logs
- Specify environment and versions

## 📝 Changelog

### Version 1.0.0

- ✅ Complete user flow documentation
- ✅ Technical architecture diagrams
- ✅ Implementation guidelines
- ✅ Responsive design considerations
- ✅ Security and privacy guidelines
- ✅ Core database schema and API design
- ✅ Phase 1: Setup Base completed

### Future Enhancements

- 🔄 Interactive diagram previews
- 🔄 API documentation
- 🔄 Deployment guides
- 🔄 Testing strategies

## 🔍 Key Features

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

## 🔧 Development Approach

This project follows an incremental development approach:

1. **Setup First**: Get the basic Next.js + TypeScript + Tailwind setup working
2. **UI Components**: Add shadcn/ui components and basic styling
3. **Core Logic**: Implement the main functionality (groups, expenses, splits)
4. **Database Integration**: Connect to Supabase and implement data persistence
5. **Testing & Polish**: Add validation, testing, and final optimizations

## 🔐 Authentication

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

## 🗄️ Database Schema

The application uses the following core tables:

- `users` - User accounts for session isolation
- `groups` - Expense groups (name, description, creator_id, created_at)
- `group_members` - Group members (name, email, group_id, joined_at)
- `expenses` - Individual expenses (title, amount, paid_by_id, group_id, date)
- `expense_splits` - How expenses are split between members (expense_id, member_id, amount)

## 📄 License

This project is licensed under the MIT License.

---

_This documentation is a living document and should be updated regularly as the Mame Split application evolves._
