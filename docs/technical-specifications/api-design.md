# API Design - Mame Split Application

This document outlines the RESTful API design for the Mame Split expense tracking application, including endpoints, request/response formats, authentication, and error handling.

## 📋 API Overview

### Base URL
- **Development**: `http://localhost:3000/api`
- **Production**: `https://your-domain.com/api`

### Authentication
All API endpoints (except auth endpoints) require authentication via Bearer token in the Authorization header:
```
Authorization: Bearer <supabase_jwt_token>
```

### Response Format
All API responses follow this standard format:
```json
{
  "success": true,
  "data": {},
  "message": "Operation successful",
  "errors": null
}
```

### Error Response Format
```json
{
  "success": false,
  "data": null,
  "message": "Error description",
  "errors": [
    {
      "field": "field_name",
      "message": "Specific error message"
    }
  ]
}
```

## 🔐 Authentication Endpoints

### POST /auth/login
Authenticate user and return JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "name": "John Doe"
    },
    "token": "jwt_token_here",
    "expires_at": "2024-12-31T23:59:59Z"
  },
  "message": "Login successful"
}
```

### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "name": "John Doe"
    }
  },
  "message": "Registration successful"
}
```

### POST /auth/logout
Invalidate user session.

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### GET /auth/me
Get current authenticated user information.

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "name": "John Doe",
      "created_at": "2024-01-01T00:00:00Z"
    }
  }
}
```

## 👥 Groups API

### GET /groups
Get all groups for the authenticated user.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 50)
- `search` (optional): Search term for group name

**Response:**
```json
{
  "success": true,
  "data": {
    "groups": [
      {
        "id": "group_id",
        "name": "Trip to Japan",
        "description": "Summer 2024 trip",
        "created_at": "2024-01-01T00:00:00Z",
        "updated_at": "2024-01-15T00:00:00Z",
        "member_count": 4,
        "expense_count": 8,
        "balance": 320.50
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "total_pages": 1
    }
  }
}
```

### POST /groups
Create a new group.

**Request Body:**
```json
{
  "name": "Trip to Japan",
  "description": "Summer 2024 trip"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "group": {
      "id": "group_id",
      "name": "Trip to Japan",
      "description": "Summer 2024 trip",
      "created_at": "2024-01-15T00:00:00Z",
      "creator_id": "user_id"
    }
  },
  "message": "Group created successfully"
}
```

### GET /groups/[id]
Get a specific group by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "group": {
      "id": "group_id",
      "name": "Trip to Japan",
      "description": "Summer 2024 trip",
      "created_at": "2024-01-15T00:00:00Z",
      "updated_at": "2024-01-15T00:00:00Z",
      "creator": {
        "id": "user_id",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "members": [
        {
          "id": "member_id",
          "name": "John Doe",
          "email": "john@example.com",
          "joined_at": "2024-01-15T00:00:00Z"
        }
      ]
    }
  }
}
```

### PUT /groups/[id]
Update a group.

**Request Body:**
```json
{
  "name": "Updated Group Name",
  "description": "Updated description"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "group": {
      "id": "group_id",
      "name": "Updated Group Name",
      "description": "Updated description",
      "updated_at": "2024-01-16T00:00:00Z"
    }
  }
}
```

### DELETE /groups/[id]
Delete a group.

**Response:**
```json
{
  "success": true,
  "message": "Group deleted successfully"
}
```

### POST /groups/[id]/members
Add a member to a group.

**Request Body:**
```json
{
  "email": "newmember@example.com",
  "name": "New Member"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "member": {
      "id": "member_id",
      "name": "New Member",
      "email": "newmember@example.com",
      "joined_at": "2024-01-16T00:00:00Z"
    }
  },
  "message": "Member added successfully"
}
```

### DELETE /groups/[id]/members/[memberId]
Remove a member from a group.

**Response:**
```json
{
  "success": true,
  "message": "Member removed successfully"
}
```

## 💰 Expenses API

### GET /expenses
Get all expenses for a group.

**Query Parameters:**
- `groupId` (required): Filter by group ID
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 50)
- `startDate` (optional): Filter by start date (YYYY-MM-DD)
- `endDate` (optional): Filter by end date (YYYY-MM-DD)
- `sortBy` (optional): Sort field (default: created_at)
- `sortOrder` (optional): Sort direction (default: desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "expenses": [
      {
        "id": "expense_id",
        "title": "Dinner at Restaurant",
        "amount": 85.50,
        "currency": "EUR",
        "date": "2024-01-20T19:00:00Z",
        "description": "Team dinner after project completion",
        "created_at": "2024-01-20T19:30:00Z",
        "updated_at": "2024-01-20T19:30:00Z",
        "paid_by": {
          "id": "user_id",
          "name": "John Doe",
          "email": "john@example.com"
        },
        "splits": [
          {
            "id": "split_id",
            "user_id": "user_id",
            "amount_owed": 21.38,
            "amount_paid": 0,
            "split_type": "EQUAL"
          }
        ]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 8,
      "total_pages": 1
    }
  }
}
```

### POST /expenses
Create a new expense.

**Request Body:**
```json
{
  "groupId": "group_id",
  "title": "Dinner at Restaurant",
  "amount": 85.50,
  "currency": "EUR",
  "date": "2024-01-20T19:00:00Z",
  "description": "Team dinner after project completion",
  "paidById": "user_id",
  "splits": [
    {
      "userId": "user_id_1",
      "amountOwed": 21.38,
      "splitType": "EQUAL"
    },
    {
      "userId": "user_id_2",
      "amountOwed": 42.76,
      "splitType": "CUSTOM"
    },
    {
      "userId": "user_id_3",
      "amountOwed": 21.38,
      "splitType": "EQUAL"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "expense": {
      "id": "expense_id",
      "title": "Dinner at Restaurant",
      "amount": 85.50,
      "currency": "EUR",
      "date": "2024-01-20T19:00:00Z",
      "description": "Team dinner after project completion",
      "created_at": "2024-01-20T19:30:00Z",
      "paid_by": {
        "id": "user_id",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "splits": [
        {
          "id": "split_id",
          "user": {
            "id": "user_id_1",
            "name": "Jane Smith",
            "email": "jane@example.com"
          },
          "amount_owed": 21.38,
          "amount_paid": 0,
          "split_type": "EQUAL"
        }
      ]
    }
  },
  "message": "Expense created successfully"
}
```

### GET /expenses/[id]
Get a specific expense by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "expense": {
      "id": "expense_id",
      "title": "Dinner at Restaurant",
      "amount": 85.50,
      "currency": "EUR",
      "date": "2024-01-20T19:00:00Z",
      "description": "Team dinner after project completion",
      "created_at": "2024-01-20T19:30:00Z",
      "updated_at": "2024-01-20T19:30:00Z",
      "paid_by": {
        "id": "user_id",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "splits": [
        {
          "id": "split_id",
          "user": {
            "id": "user_id_1",
            "name": "Jane Smith",
            "email": "jane@example.com"
          },
          "amount_owed": 21.38,
          "amount_paid": 0,
          "split_type": "EQUAL"
        }
      ]
    }
  }
}
```

### PUT /expenses/[id]
Update an expense.

**Request Body:**
```json
{
  "title": "Updated Expense Title",
  "amount": 95.50,
  "description": "Updated description"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "expense": {
      "id": "expense_id",
      "title": "Updated Expense Title",
      "amount": 95.50,
      "description": "Updated description",
      "updated_at": "2024-01-21T00:00:00Z"
    }
  }
}
```

### DELETE /expenses/[id]
Delete an expense.

**Response:**
```json
{
  "success": true,
  "message": "Expense deleted successfully"
}
```

## 💳 Balances API

### GET /balances/[groupId]
Get balance information for a group.

**Response:**
```json
{
  "success": true,
  "data": {
    "group": {
      "id": "group_id",
      "name": "Trip to Japan",
      "balance": 0
    },
    "balances": [
      {
        "user": {
          "id": "user_id",
          "name": "John Doe",
          "email": "john@example.com"
        },
        "total_paid": 625.25,
        "total_owed": 416.83,
        "balance": 208.42,
        "type": "CREDIT"
      },
      {
        "user": {
          "id": "user_id_2",
          "name": "Jane Smith",
          "email": "jane@example.com"
        },
        "total_paid": 416.83,
        "total_owed": 416.83,
        "balance": 0,
        "type": "SETTLED"
      },
      {
        "user": {
          "id": "user_id_3",
          "name": "Bob Wilson",
          "email": "bob@example.com"
        },
        "total_paid": 208.42,
        "total_owed": 416.83,
        "balance": -208.42,
        "type": "DEBT"
      }
    ],
    "suggested_settlements": [
      {
        "from_user": {
          "id": "user_id_3",
          "name": "Bob Wilson"
        },
        "to_user": {
          "id": "user_id",
          "name": "John Doe"
        },
        "amount": 208.42
      }
    ]
  }
}
```

### POST /balances/[groupId]/settle
Create a settlement between users.

**Request Body:**
```json
{
  "fromUserId": "user_id_3",
  "toUserId": "user_id",
  "amount": 208.42,
  "description": "Settlement for dinner expense"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "settlement": {
      "id": "settlement_id",
      "from_user": {
        "id": "user_id_3",
        "name": "Bob Wilson"
      },
      "to_user": {
        "id": "user_id",
        "name": "John Doe"
      },
      "amount": 208.42,
      "description": "Settlement for dinner expense",
      "created_at": "2024-01-22T00:00:00Z"
    }
  },
  "message": "Settlement created successfully"
}
```

## 📊 Reports API

### GET /reports/[groupId]/expenses
Generate expense report for a group.

**Query Parameters:**
- `startDate` (optional): Start date (YYYY-MM-DD)
- `endDate` (optional): End date (YYYY-MM-DD)
- `format` (optional): Export format (csv, pdf) - default: json

**Response (JSON):**
```json
{
  "success": true,
  "data": {
    "group": {
      "id": "group_id",
      "name": "Trip to Japan"
    },
    "period": {
      "start": "2024-01-01",
      "end": "2024-01-31"
    },
    "summary": {
      "total_expenses": 1250.50,
      "total_members": 4,
      "average_expense": 62.53,
      "expense_count": 20
    },
    "expenses": [
      {
        "id": "expense_id",
        "title": "Dinner at Restaurant",
        "amount": 85.50,
        "date": "2024-01-20",
        "paid_by": "John Doe",
        "split_between": ["John Doe", "Jane Smith", "Bob Wilson"]
      }
    ]
  }
}
```

### GET /reports/[groupId]/balances
Generate balance report for a group.

**Query Parameters:**
- `format` (optional): Export format (csv, pdf) - default: json

**Response (JSON):**
```json
{
  "success": true,
  "data": {
    "group": {
      "id": "group_id",
      "name": "Trip to Japan"
    },
    "generated_at": "2024-01-22T00:00:00Z",
    "balances": [
      {
        "user": "John Doe",
        "balance": 208.42,
        "type": "CREDIT"
      },
      {
        "user": "Jane Smith",
        "balance": 0,
        "type": "SETTLED"
      },
      {
        "user": "Bob Wilson",
        "balance": -208.42,
        "type": "DEBT"
      }
    ]
  }
}
```

## 🔧 Error Handling

### HTTP Status Codes
- **200 OK**: Successful request
- **201 Created**: Resource created successfully
- **400 Bad Request**: Invalid request parameters
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **409 Conflict**: Resource conflict (e.g., duplicate)
- **422 Unprocessable Entity**: Validation error
- **500 Internal Server Error**: Server error

### Common Error Responses

#### Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters"
    }
  ]
}
```

#### Authentication Error
```json
{
  "success": false,
  "message": "Invalid authentication credentials",
  "errors": null
}
```

#### Not Found Error
```json
{
  "success": false,
  "message": "Group not found",
  "errors": null
}
```

#### Permission Error
```json
{
  "success": false,
  "message": "You don't have permission to perform this action",
  "errors": null
}
```

## 🔄 Real-time Updates

### WebSocket Events
The application supports real-time updates via Supabase subscriptions:

#### Group Updates
```javascript
// Listen for group changes
supabase
  .channel('group-changes')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'groups' }, 
    (payload) => {
      console.log('Group changed:', payload)
    }
  )
  .subscribe()
```

#### Expense Updates
```javascript
// Listen for expense changes
supabase
  .channel('expense-changes')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'expenses' }, 
    (payload) => {
      console.log('Expense changed:', payload)
    }
  )
  .subscribe()
```

## 📝 Rate Limiting

### API Rate Limits
- **Authentication endpoints**: 5 requests per minute
- **Group endpoints**: 60 requests per minute
- **Expense endpoints**: 120 requests per minute
- **Balance endpoints**: 30 requests per minute

### Rate Limit Response
```json
{
  "success": false,
  "message": "Rate limit exceeded",
  "errors": null,
  "rate_limit": {
    "limit": 60,
    "remaining": 0,
    "reset": "2024-01-22T00:00:00Z"
  }
}
```

## 🔒 Security Considerations

### Input Validation
- All inputs are validated using Zod schemas
- SQL injection prevention with parameterized queries
- XSS protection through output encoding

### Authentication
- JWT tokens with expiration (24 hours)
- Refresh token mechanism (future enhancement)
- Password hashing with bcrypt

### Authorization
- Role-based access control (admin, member, viewer)
- Resource ownership validation
- Group isolation enforcement

---

*This API design document should be updated as the application evolves. All endpoints should be implemented according to these specifications.*