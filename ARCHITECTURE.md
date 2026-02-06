# Multi-Table Role-Based Authentication System

## Architecture Overview

This application implements a **multi-table inheritance pattern** for role-based user management. User data is split across multiple MongoDB collections:

### Database Structure

```
┌─────────────────┐
│  users          │  (Common data for all users)
│  - _id          │
│  - name         │
│  - email        │
│  - password     │
│  - role         │
│  - isVerified   │
│  - timestamps   │
└────────┬────────┘
         │
         │ Foreign Key (userId)
         │
    ┌────┴────┬─────────┬─────────┐
    │         │         │         │
┌───▼────┐ ┌──▼─────┐ ┌▼────────┐
│freelan-│ │clients │ │admins   │
│cers    │ │        │ │         │
│        │ │        │ │         │
│- userId│ │- userId│ │- userId │
│- skills│ │- company│ │- dept   │
│- rate  │ │- industry│ │- perms │
│- bio   │ │- website│ │- access │
└────────┘ └────────┘ └─────────┘
```

### Collections

#### 1. **users** (Common Collection)

Stores authentication and basic user information:

- `_id`: MongoDB ObjectId (Primary Key)
- `name`: User's full name
- `email`: Unique email address
- `password`: Hashed password
- `role`: User role (`"freelancer"`, `"client"`, or `"admin"`)
- `isVerified`: Email verification status
- `verificationToken`, `verificationExpires`: Email verification
- `resetPasswordToken`, `resetPasswordExpires`: Password reset
- `createdAt`, `updatedAt`: Timestamps

#### 2. **freelancers** (Role-Specific Collection)

Stores freelancer-specific data:

- `userId`: Foreign key to `users._id` (unique)
- `skills`: Array of skills
- `hourlyRate`: Hourly rate
- `portfolio`: Portfolio URL
- `bio`: Biography
- `availability`: Status (`"available"`, `"busy"`, `"unavailable"`)
- `completedProjects`: Number of completed projects
- `rating`: Rating (0-5)

#### 3. **clients** (Role-Specific Collection)

Stores client-specific data:

- `userId`: Foreign key to `users._id` (unique)
- `companyName`: Company name
- `industry`: Industry type
- `website`: Company website
- `address`: Company address
- `phone`: Contact phone
- `projectsPosted`: Number of projects posted
- `totalSpent`: Total amount spent

#### 4. **admins** (Role-Specific Collection)

Stores admin-specific data:

- `userId`: Foreign key to `users._id` (unique)
- `department`: Admin department
- `permissions`: Array of permissions
- `accessLevel`: Access level (`"super"`, `"standard"`, `"limited"`)
- `lastLogin`: Last login timestamp

---

## How It Works

### 1. **User Registration**

When a user registers, the system:

1. Creates a record in the `users` collection with common data
2. Automatically creates a corresponding record in the role-specific collection (`freelancers`, `clients`, or `admins`)
3. Links them via the `userId` foreign key

**Example Flow:**

```typescript
// User registers as a freelancer
POST /api/auth/signup
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "freelancer"
}

// System creates:
// 1. Record in users collection
// 2. Record in freelancers collection with userId = user._id
```

### 2. **Fetching User Profile**

When fetching a user profile, the system:

1. Retrieves the user from the `users` collection
2. Based on the `role`, fetches corresponding data from the role-specific collection
3. Returns both datasets together

**Example:**

```typescript
GET /api/users/me

// Returns:
{
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "freelancer",
    "isVerified": true
  },
  "roleData": {
    "userId": "...",
    "skills": ["JavaScript", "TypeScript"],
    "hourlyRate": 50,
    "availability": "available"
  }
}
```

### 3. **Updating Role-Specific Data**

Users can update their role-specific information:

```typescript
PATCH /api/users/role-data
{
  "skills": ["JavaScript", "TypeScript", "React"],
  "hourlyRate": 60,
  "bio": "Full-stack developer with 5 years experience"
}
```

---

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login
- `POST /api/auth/verify-email` - Verify email
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/logout` - Logout

### User Profile

- `GET /api/users/me` - Get current user profile (includes role data)
- `PATCH /api/users/update` - Update basic profile (name, email)
- `PATCH /api/users/change-password` - Change password
- `PATCH /api/users/role-data` - Update role-specific data

---

## Code Examples

### Example 1: Updating Freelancer Profile

```typescript
// Update freelancer-specific data
PATCH /api/users/role-data
Authorization: Bearer <token>

{
  "skills": ["Node.js", "MongoDB", "React"],
  "hourlyRate": 75,
  "bio": "Senior full-stack developer",
  "availability": "available"
}
```

### Example 2: Updating Client Profile

```typescript
// Update client-specific data
PATCH /api/users/role-data
Authorization: Bearer <token>

{
  "companyName": "Tech Corp",
  "industry": "Technology",
  "website": "https://techcorp.com",
  "phone": "+1234567890"
}
```

### Example 3: Querying with Population

```typescript
// In your service layer, you can populate user data
const freelancer = await Freelancer.findOne({ userId }).populate(
  "userId",
  "-password",
); // Populate user data, exclude password

// Returns freelancer data with full user object
```

---

## Benefits of This Architecture

1. **Separation of Concerns**: Common user data is separated from role-specific data
2. **Scalability**: Easy to add new roles by creating new collections
3. **Performance**: Only fetch role-specific data when needed
4. **Flexibility**: Each role can have completely different fields
5. **Data Integrity**: Foreign key relationships ensure consistency
6. **Type Safety**: TypeScript interfaces for each role

---

## File Structure

```
app/
├── modules/
│   ├── user/
│   │   ├── user.model.ts          # User model (common data)
│   │   ├── user.types.ts          # User types
│   │   ├── user.service.ts        # User services (includes role data fetching)
│   │   ├── user.controller.ts     # User controllers
│   │   └── user.routes.ts         # User routes
│   ├── freelancer/
│   │   └── freelancer.model.ts    # Freelancer-specific model
│   ├── client/
│   │   └── client.model.ts        # Client-specific model
│   ├── admin/
│   │   └── admin.model.ts         # Admin-specific model
│   └── auth/
│       ├── auth.service.ts        # Auth services (creates role records)
│       └── ...
└── ...
```

---

## Migration Guide

If you have existing users and want to migrate to this structure:

1. **Create role-specific collections** for existing users:

```typescript
// Migration script example
const users = await User.find();

for (const user of users) {
  switch (user.role) {
    case "freelancer":
      await Freelancer.create({ userId: user._id });
      break;
    case "client":
      await Client.create({ userId: user._id });
      break;
    case "admin":
      await Admin.create({ userId: user._id });
      break;
  }
}
```

---

## Testing

### Test User Registration

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "freelancer"
  }'
```

### Test Profile Fetch

```bash
curl -X GET http://localhost:3000/api/users/me \
  -H "Cookie: accessToken=<your-token>"
```

### Test Role Data Update

```bash
curl -X PATCH http://localhost:3000/api/users/role-data \
  -H "Content-Type: application/json" \
  -H "Cookie: accessToken=<your-token>" \
  -d '{
    "skills": ["JavaScript", "TypeScript"],
    "hourlyRate": 50
  }'
```

---

## Future Enhancements

1. **Add validation schemas** for role-specific data updates
2. **Create dedicated controllers** for each role (FreelancerController, ClientController, etc.)
3. **Add role-specific routes** (e.g., `/api/freelancers/portfolio`)
4. **Implement search/filtering** across role-specific collections
5. **Add indexes** on `userId` fields for better query performance
6. **Create aggregation pipelines** for complex queries joining users with role data
