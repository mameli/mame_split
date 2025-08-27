# Mame Split Application - User Flow Diagram

## Overview

This document contains the comprehensive user flow diagram for the Mame Split expense tracking application, built with Next.js 15, TypeScript, Supabase, and modern web technologies.

## Main User Flow

```mermaid
graph TB
    subgraph "Authentication Phase"
        A[Landing Page] --> B[Login/Register]
        B --> C{Authenticated?}
        C -->|No| D[Supabase Auth]
        D --> E[Dashboard]
        C -->|Yes| E
    end

    subgraph "Dashboard Phase"
        E --> F[Groups List]
        F --> G{Group Selected?}
        G -->|No| H[Create New Group]
        G -->|Yes| I[Group Detail]
        H --> F
    end

    subgraph "Group Management Phase"
        I --> J[Manage Members]
        I --> K[View Expenses]
        I --> L[View Balance]
        J --> I
        K --> I
        L --> I
    end

    subgraph "Expense Management Phase"
        K --> M[Add Expense]
        M --> N{Split Type?}
        N -->|Equal| O[Equal Split Logic]
        N -->|Custom| P[Custom Split Logic]
        N -->|Percentage| Q[Percentage Split Logic]
        O --> K
        P --> K
        Q --> K
    end

    subgraph "Settlement Phase"
        L --> R[Balance Overview]
        R --> S[Individual Balances]
        S --> T[Settlement Options]
        T --> U[Mark as Settled]
        U --> L
    end

    style A fill:#e1f5fe
    style E fill:#f3e5f5
    style I fill:#e8f5e8
    style M fill:#fff3e0
    style R fill:#fce4ec
```

## Detailed Flow Breakdown

### 1. Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant LP as Landing Page
    participant Auth as Supabase Auth
    participant DB as Database
    participant D as Dashboard

    U->>LP: Access App
    LP->>U: Show Landing Page
    U->>Auth: Click Login/Register
    Auth->>U: Show Auth Form
    U->>Auth: Submit Credentials
    Auth->>DB: Validate User
    DB-->>Auth: User Data
    Auth->>U: Create Session
    Auth->>D: Redirect to Dashboard
    D->>U: Show User Data
```

### 2. Dashboard Flow

```mermaid
graph TD
    subgraph "Dashboard Components"
        A[Header] --> B[User Info]
        A --> C[Navigation]
        A --> D[Logout]
        
        E[Quick Stats] --> F[Total Groups]
        E --> G[Total Expenses]
        E --> H[Active Groups]
        
        I[Groups Grid] --> J[Group Card 1]
        I --> K[Group Card 2]
        I --> L[Group Card 3]
        
        M[Actions] --> N[Create Group]
        M --> O[Import Expenses]
        M --> P[Settings]
    end

    J --> Q[Group Detail]
    K --> Q
    L --> Q
    N --> I

    style A fill:#e3f2fd
    style E fill:#f3e5f5
    style I fill:#e8f5e8
    style M fill:#fff3e0
```

### 3. Group Management Flow

```mermaid
graph LR
    subgraph "Group Detail Page"
        A[Group Header] --> B[Group Name]
        A --> C[Description]
        A --> D[Created Date]
        A --> E[Actions]
        
        F[Members Section] --> G[Member List]
        F --> H[Add Member]
        
        I[Expense Summary] --> J[Total Expenses]
        I --> K[This Month]
        I --> L[Average per Expense]
        
        M[Navigation] --> N[Expenses Tab]
        M --> O[Balance Tab]
        M --> P[Settings Tab]
    end

    E --> Q[Edit Group]
    E --> R[Delete Group]
    H --> S[Add Member Form]
    N --> T[Expense List]
    O --> U[Balance Overview]

    style A fill:#e1f5fe
    style F fill:#f3e5f5
    style I fill:#e8f5e8
    style M fill:#fff3e0
```

### 4. Expense Management Flow

```mermaid
graph TB
    subgraph "Add Expense Form"
        A[Title] --> B[Expense Title Input]
        C[Amount] --> D[Amount Input]
        E[Date] --> F[Date Picker]
        G[Paid By] --> H[User Selector]
        I[Split Between] --> J[Member Selector]
        K[Split Type] --> L[Split Options]
        M[Description] --> N[Textarea]
        O[Receipt] --> P[File Upload]
    end

    subgraph "Split Logic"
        L --> Q{Split Type}
        Q -->|Equal| R[Equal Split Calculation]
        Q -->|Custom| S[Custom Amount Input]
        Q -->|Percentage| T[Percentage Input]
    end

    subgraph "Expense List"
        U[Expense Cards] --> V[Expense Details]
        U --> W[Edit/Delete Actions]
    end

    B --> X[Submit Form]
    D --> X
    F --> X
    H --> X
    J --> X
    L --> X
    N --> X
    P --> X

    X --> Y[Save to Database]
    Y --> Z[Refresh Expense List]
    Z --> U

    style A fill:#e3f2fd
    style L fill:#f3e5f5
    style U fill:#e8f5e8
    style X fill:#fff3e0
```

### 5. Settlement Flow

```mermaid
graph TD
    subgraph "Balance Overview"
        A[Group Balance] --> B[Total Expenses]
        A --> C[Total Paid]
        A --> D[Net Balance]
    end

    subgraph "Individual Balances"
        E[John Doe] --> F[Paid: €625.25]
        E --> G[Owed: €416.83]
        E --> H[Balance: +€208.42]
        
        I[Jane Smith] --> J[Paid: €416.83]
        I --> K[Owed: €416.83]
        I --> L[Balance: €0.00]
        
        M[Bob Wilson] --> N[Paid: €208.42]
        M --> O[Owed: €416.83]
        M --> P[Balance: -€208.42]
    end

    subgraph "Settlement Options"
        Q[Suggested Settlements] --> R[Bob → John: €208.42]
        S[Actions] --> T[Create Settlement]
        S --> U[Mark as Settled]
        S --> V[Export Report]
    end

    H --> W[Settle Up]
    L --> X[✓ Settled]
    P --> Y[Pay Now]
    T --> Z[Process Settlement]
    U --> AA[Update Balance]

    style A fill:#e1f5fe
    style E fill:#f3e5f5
    style Q fill:#e8f5e8
    style S fill:#fff3e0
```

## Tech Stack Integration

### Next.js 15 + TypeScript Integration

```mermaid
graph LR
    subgraph "Frontend Layer"
        A[Next.js App Router] --> B[Server Components]
        A --> C[Client Components]
        A --> D[API Routes]
        
        E[TypeScript] --> F[Type Safety]
        E --> G[Interface Definitions]
        E --> H[Type Checking]
    end

    subgraph "UI Layer"
        I[Tailwind CSS] --> J[Responsive Design]
        I --> K[Utility Classes]
        I --> L[Custom Themes]
        
        M[shadcn/ui] --> N[Component Library]
        M --> O[Accessibility]
        M --> P[Consistent Design]
    end

    B --> Q[Dashboard]
    C --> R[Forms]
    D --> S[API Endpoints]
    F --> T[Data Validation]
    G --> U[Component Props]
    H --> V[Error Prevention]
    J --> W[Mobile First]
    K --> X[Fast Styling]
    L --> Y[Brand Consistency]
    N --> Z[Reusable Components]
    O --> AA[WCAG Compliance]
    P --> BB[Design System]

    style A fill:#e3f2fd
    style E fill:#f3e5f5
    style I fill:#e8f5e8
    style M fill:#fff3e0
```

### State Management & Data Flow

```mermaid
graph TB
    subgraph "State Management"
        A[Zustand Store] --> B[User State]
        A --> C[Groups State]
        A --> D[Expenses State]
        A --> E[UI State]
    end

    subgraph "Data Flow"
        F[Supabase Client] --> G[Auth State]
        F --> H[Database Operations]
        F --> I[Real-time Updates]
        
        J[Drizzle ORM] --> K[Type-safe Queries]
        J --> L[Database Schema]
        J --> M[Migrations]
        
        N[Zod Validation] --> O[Form Validation]
        N --> P[Schema Checking]
        N --> Q[Error Handling]
    end

    B --> R[User Context]
    C --> S[Groups Context]
    D --> T[Expenses Context]
    E --> U[UI Components]
    G --> V[Authentication]
    H --> W[Data Persistence]
    I --> X[Live Updates]
    K --> Y[Database Access]
    L --> Z[Schema Management]
    M --> AA[Version Control]
    O --> BB[Form Validation]
    P --> CC[Data Integrity]
    Q --> DD[Error Messages]

    style A fill:#e1f5fe
    style F fill:#f3e5f5
    style J fill:#e8f5e8
    style N fill:#fff3e0
```

## Error Handling & Loading States

### Error Handling Flow

```mermaid
graph TD
    subgraph "Error Types"
        A[Authentication Errors] --> B[Invalid Credentials]
        A --> C[Network Issues]
        A --> D[Session Expired]
        
        E[Form Validation Errors] --> F[Required Fields]
        E --> G[Invalid Formats]
        E --> H[Business Logic]
        
        I[API Errors] --> J[Network Failures]
        I --> K[Server Errors]
        I --> L[Rate Limiting]
        
        M[UI Errors] --> N[Component Errors]
        M --> O[State Management]
        M --> P[Rendering Issues]
    end

    subgraph "Error Handling Strategy"
        Q[Error Detection] --> R[Error Classification]
        R --> S[Error Recovery]
        S --> T[User Notification]
        T --> U[Logging]
    end

    B --> V[Show Login Error]
    C --> W[Show Network Error]
    D --> X[Force Re-login]
    F --> Y[Show Field Error]
    G --> Z[Show Format Error]
    H --> AA[Show Business Error]
    J --> AB[Show Retry Option]
    K --> AC[Show Server Error]
    L --> AD[Show Rate Limit]
    N --> AE[Show Component Error]
    O --> AF[Show State Error]
    P --> AG[Show Render Error]

    style A fill:#ffebee
    style E fill:#fff3e0
    style I fill:#fce4ec
    style M fill:#e8f5e8
    style Q fill:#e3f2fd
```

### Loading States Flow

```mermaid
graph LR
    subgraph "Loading States"
        A[Authentication Loading] --> B[Login Spinner]
        A --> C[Registration Spinner]
        
        D[Data Loading] --> E[Skeleton Screens]
        D --> F[Progress Indicators]
        D --> G[Loading Messages]
        
        H[Form Loading] --> I[Button Spinners]
        H --> J[Form Validation]
        H --> K[File Upload Progress]
        
        L[Navigation Loading] --> M[Page Transitions]
        L --> N[Route Changes]
        L --> O[Back Navigation]
    end

    subgraph "Loading Strategy"
        P[Loading Detection] --> Q[Loading Indicators]
        Q --> R[Performance Optimization]
        R --> S[User Experience]
    end

    B --> T[Show During Auth]
    C --> T
    E --> U[Show During Data Fetch]
    F --> V[Show During Operations]
    G --> W[Show During Processing]
    I --> X[Show During Submit]
    J --> Y[Show During Validation]
    K --> Z[Show During Upload]
    M --> AA[Show During Navigation]
    N --> AB[Show During Routing]
    O --> AC[Show During Back]

    style A fill:#e3f2fd
    style D fill:#f3e5f5
    style H fill:#e8f5e8
    style L fill:#fff3e0
    style P fill:#fce4ec
```

## Responsive Design Considerations

### Mobile-First Approach

```mermaid
graph TD
    subgraph "Mobile Design"
        A[Small Screens] --> B[Tap Targets]
        A --> C[Compact Layouts]
        A --> D[Gesture Support]
        A --> E[Performance Optimized]
        
        F[Touch Interactions] --> G[Large Buttons]
        F --> H[Swipe Gestures]
        F --> I[Pinch to Zoom]
        F --> J[Long Press]
    end

    subgraph "Tablet Design"
        K[Medium Screens] --> L[Enhanced Layouts]
        K --> M[Split Views]
        K --> N[Improved Spacing]
        K --> O[Enhanced Typography]
        
        P[Tablet Interactions] --> Q[Mouse Support]
        P --> R[Keyboard Navigation]
        P --> S[Multi-touch]
    end

    subgraph "Desktop Design"
        T[Large Screens] --> U[Multi-column Layouts]
        T --> V[Enhanced Features]
        T --> W[Detailed Information]
        T --> X[Mouse Interactions]
        
        Y[Desktop Interactions] --> Z[Right-click Menus]
        Y --> AA[Keyboard Shortcuts]
        Y --> AB[Drag and Drop]
        Y --> AC[Context Menus]
    end

    B --> AD[Accessibility]
    C --> AE[Content Prioritization]
    D --> AF[User Experience]
    E --> AG[Fast Loading]
    L --> AH[Better Information Density]
    M --> AI[Improved Workflow]
    U --> AJ[Enhanced Productivity]
    V --> AK[Advanced Features]

    style A fill:#e1f5fe
    style K fill:#f3e5f5
    style T fill:#e8f5e8
    style F fill:#fff3e0
    style P fill:#fce4ec
    style Y fill:#fff8e1
```

### Accessibility Features

```mermaid
graph LR
    subgraph "Accessibility Features"
        A[Screen Reader Support] --> B[ARIA Labels]
        A --> C[Semantic HTML]
        A --> D[Live Regions]
        
        E[Keyboard Navigation] --> F[Full Keyboard Access]
        E --> G[Focus Management]
        E --> H[Skip Links]
        
        I[Visual Accessibility] --> J[Color Contrast]
        I --> K[Font Sizes]
        I --> L[High Contrast Mode]
        
        M[Motor Accessibility] --> N[Large Click Targets]
        M --> O[Reduced Motion]
        M --> P[Voice Control]
    end

    subgraph "Implementation"
        Q[Development] --> R[Automated Testing]
        Q --> S[Manual Testing]
        Q --> T[User Feedback]
        
        U[Standards] --> V[WCAG 2.1]
        U --> W[Section 508]
        U --> X[EN 301 549]
    end

    B --> Y[Screen Reader Compatibility]
    C --> Z[Semantic Structure]
    D --> AA[Dynamic Content Updates]
    F --> AB[Keyboard-only Navigation]
    G --> AC[Visible Focus Indicators]
    J --> AD[Compliant Color Scheme]
    K --> AE[Scalable Typography]
    N --> AF[Easy Interaction]
    O --> AG[Reduced Seizure Risk]

    style A fill:#e3f2fd
    style E fill:#f3e5f5
    style I fill:#e8f5e8
    style M fill:#fff3e0
    style Q fill:#fce4ec
    style U fill:#fff8e1
```

## Progressive Development Phases

### Phase 1: Setup & Authentication

```mermaid
gantt
    title Phase 1: Setup & Authentication
    dateFormat  YYYY-MM-DD
    section Setup
    Initialize Next.js 15     :active, 2024-01-01, 3d
    Configure TypeScript      :         2024-01-02, 2d
    Setup Tailwind CSS        :         2024-01-03, 2d
    Install shadcn/ui         :         2024-01-04, 2d
    
    section Authentication
    Supabase Auth Setup      :active, 2024-01-05, 3d
    Login/Register Forms     :         2024-01-06, 3d
    Session Management       :         2024-01-07, 2d
    Protected Routes         :         2024-01-08, 2d
```

### Phase 2: Core Features

```mermaid
gantt
    title Phase 2: Core Features
    dateFormat  YYYY-MM-DD
    section UI Components
    Basic Components         :active, 2024-01-09, 4d
    Forms & Validation       :         2024-01-10, 3d
    Layout Components        :         2024-01-11, 3d
    
    section State Management
    Zustand Setup            :active, 2024-01-12, 2d
    Store Implementation     :         2024-01-13, 3d
    State Integration        :         2024-01-14, 2d
    
    section Database
    Supabase Configuration  :active, 2024-01-15, 2d
    Drizzle ORM Setup        :         2024-01-16, 2d
    Schema Definition        :         2024-01-17, 3d
```

### Phase 3: Main Implementation

```mermaid
gantt
    title Phase 3: Main Implementation
    dateFormat  YYYY-MM-DD
    section Pages
    Dashboard                :active, 2024-01-18, 4d
    Group Management         :         2024-01-19, 4d
    Expense Management       :         2024-01-20, 4d
    Settlement Flow          :         2024-01-21, 3d
    
    section Features
    CRUD Operations          :active, 2024-01-22, 4d
    Split Logic              :         2024-01-23, 3d
    Balance Calculation      :         2024-01-24, 3d
    Group Isolation          :         2024-01-25, 2d
```

### Phase 4: Testing & Optimization

```mermaid
gantt
    title Phase 4: Testing & Optimization
    dateFormat  YYYY-MM-DD
    section Testing
    Unit Tests               :active, 2024-01-26, 3d
    Integration Tests        :         2024-01-27, 3d
    E2E Tests                :         2024-01-28, 3d
    Accessibility Testing    :         2024-01-29, 2d
    
    section Optimization
    Performance Optimization :active, 2024-01-30, 3d
    UI/UX Improvements       :         2024-01-31, 3d
    Error Handling           :         2024-02-01, 2d
    Documentation            :         2024-02-02, 2d
```

## Conclusion

This comprehensive user flow diagram provides a complete roadmap for developing the Mame Split application. The flow covers all major user interactions, integrates the specified tech stack, includes proper error handling and loading states, and considers responsive design and accessibility requirements.

The diagram is organized into logical phases that support progressive development, allowing the team to build and test each component systematically before moving to the next phase.