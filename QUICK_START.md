# Role-Based Multi-Table Architecture - Quick Start

## What Was Implemented

✅ **Multi-table inheritance pattern** for role-based user management
✅ **Separate collections** for each role (Freelancer, Client, Admin)
✅ **Foreign key relationships** linking role data to users via `userId`
✅ **Automatic role record creation** during user registration
✅ **Services to fetch and update** role-specific data
✅ **API endpoints** for managing role data

---

## New Files Created

### Models

- `app/modules/freelancer/freelancer.model.ts` - Freelancer-specific data model
- `app/modules/client/client.model.ts` - Client-specific data model
- `app/modules/admin/admin.model.ts` - Admin-specific data model

### Documentation

- `ARCHITECTURE.md` - Complete architecture documentation
- `app/examples/role-data-examples.ts` - Code examples for common use cases

---

## Modified Files

### `app/modules/auth/auth.service.ts`

- Added imports for Freelancer, Client, Admin models
- Modified `signupService` to create role-specific records during registration
- Now creates both User record and corresponding role record

### `app/modules/user/user.service.ts`

- Added imports for role-specific models
- Modified `getProfileService` to fetch role data alongside user data
- Added `updateRoleDataService` to update role-specific information

### `app/modules/user/user.controller.ts`

- Added `updateRoleData` controller for updating role-specific data

### `app/modules/user/user.routes.ts`

- Added `PATCH /api/users/role-data` route

---

## Database Collections

### Before

```
users (all user data in one collection)
```

### After

```
users (common data: name, email, password, role, etc.)
  ↓ (linked via userId foreign key)
├── freelancers (skills, hourlyRate, bio, etc.)
├── clients (companyName, industry, website, etc.)
└── admins (department, permissions, accessLevel, etc.)
```

---

## How to Use

### 1. Register a New User

```bash
POST /api/auth/signup
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "freelancer"
}
```

**What happens:**

1. Creates record in `users` collection
2. Automatically creates record in `freelancers` collection
3. Links them via `userId`

### 2. Get User Profile (with Role Data)

```bash
GET /api/users/me
```

**Returns:**

```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "freelancer",
      "isVerified": true
    },
    "roleData": {
      "userId": "...",
      "skills": [],
      "hourlyRate": 0,
      "availability": "available",
      "rating": 0
    }
  }
}
```

### 3. Update Role-Specific Data

```bash
PATCH /api/users/role-data
{
  "skills": ["JavaScript", "TypeScript", "React"],
  "hourlyRate": 75,
  "bio": "Full-stack developer with 5 years experience",
  "availability": "available"
}
```

---

## Role-Specific Fields

### Freelancer

- `skills` - Array of skills
- `hourlyRate` - Hourly rate
- `portfolio` - Portfolio URL
- `bio` - Biography
- `availability` - "available" | "busy" | "unavailable"
- `completedProjects` - Number of completed projects
- `rating` - Rating (0-5)

### Client

- `companyName` - Company name
- `industry` - Industry type
- `website` - Company website
- `address` - Company address
- `phone` - Contact phone
- `projectsPosted` - Number of projects posted
- `totalSpent` - Total amount spent

### Admin

- `department` - Admin department
- `permissions` - Array of permissions
- `accessLevel` - "super" | "standard" | "limited"
- `lastLogin` - Last login timestamp

---

## Testing the Implementation

### 1. Start the server

```bash
npm run dev
```

### 2. Register a freelancer

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Freelancer",
    "email": "freelancer@test.com",
    "password": "password123",
    "role": "freelancer"
  }'
```

### 3. Verify email (check your email or database for token)

```bash
curl -X POST http://localhost:3000/api/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{"token": "YOUR_TOKEN_HERE"}'
```

### 4. Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "freelancer@test.com",
    "password": "password123"
  }'
```

### 5. Get profile (with role data)

```bash
curl -X GET http://localhost:3000/api/users/me \
  -b cookies.txt
```

### 6. Update role data

```bash
curl -X PATCH http://localhost:3000/api/users/role-data \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "skills": ["Node.js", "MongoDB", "React"],
    "hourlyRate": 50,
    "bio": "Experienced developer"
  }'
```

---

## Benefits

✅ **Separation of concerns** - Common vs role-specific data
✅ **Scalability** - Easy to add new roles
✅ **Performance** - Only fetch role data when needed
✅ **Flexibility** - Each role can have unique fields
✅ **Type safety** - TypeScript interfaces for each role
✅ **Data integrity** - Foreign key relationships

---

## Next Steps

1. **Add validation** for role-specific data updates
2. **Create role-specific controllers** (FreelancerController, ClientController)
3. **Add role-specific routes** (e.g., `/api/freelancers/search`)
4. **Implement search/filtering** across role collections
5. **Add database indexes** on `userId` for performance
6. **Create aggregation queries** for complex reports

---

## Need Help?

- See `ARCHITECTURE.md` for detailed documentation
- Check `app/examples/role-data-examples.ts` for code examples
- Review the models in `app/modules/{freelancer,client,admin}/`

---

**Your multi-table role-based authentication system is ready to use! 🚀**
