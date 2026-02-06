# Role-Based Authentication System

A robust **Node.js + TypeScript + MongoDB** authentication system with **multi-table role-based architecture**. Users are stored with common data in a central collection, while role-specific data (Freelancer, Client, Admin) is stored in separate collections linked via foreign keys.

![Multi-Table Architecture](https://img.shields.io/badge/Architecture-Multi--Table-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![MongoDB](https://img.shields.io/badge/MongoDB-6+-green)

---

## 🌟 Features

### Authentication

- ✅ User registration with email verification
- ✅ Login with JWT (access + refresh tokens)
- ✅ Password reset via email
- ✅ Cookie-based authentication
- ✅ Role-based access control (RBAC)

### Multi-Table Role System

- ✅ **Freelancers** - Skills, hourly rate, portfolio, availability
- ✅ **Clients** - Company info, projects posted, spending
- ✅ **Admins** - Permissions, access levels, department
- ✅ Automatic role record creation on signup
- ✅ Foreign key relationships for data integrity

### Security

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ HTTP-only cookies
- ✅ Input validation with Zod
- ✅ Helmet.js security headers
- ✅ CORS protection

---

## 📁 Project Structure

```
RoleBaseAuth/
├── app/
│   ├── common/
│   │   ├── config/          # Environment configuration
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── types/           # TypeScript type definitions
│   │   └── utils/           # JWT, mail, response helpers
│   ├── modules/
│   │   ├── auth/            # Authentication logic
│   │   ├── user/            # User management
│   │   ├── freelancer/      # Freelancer-specific data
│   │   ├── client/          # Client-specific data
│   │   ├── admin/           # Admin-specific data
│   │   └── token/           # Refresh token management
│   ├── examples/            # Code examples
│   └── index.ts             # Application entry point
├── scripts/
│   └── migrate-role-data.ts # Migration script
├── ARCHITECTURE.md          # Detailed architecture docs
├── QUICK_START.md           # Quick start guide
└── README.md                # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+
- **MongoDB** 6+
- **npm** or **yarn**

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd RoleBaseAuth
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root directory:

   ```env
   # Server
   PORT=3000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173

   # Database
   MONGO_URI=mongodb://localhost:27017/rolebaseauth

   # JWT Secrets
   JWT_ACCESS_SECRET=your-access-secret-key-here
   JWT_REFRESH_SECRET=your-refresh-secret-key-here
   JWT_ACCESS_EXPIRES=900        # 15 minutes in seconds
   JWT_REFRESH_EXPIRES=604800    # 7 days in seconds

   # Email (SMTP)
   MAIL_HOST=smtp.gmail.com
   MAIL_PORT=587
   MAIL_USER=your-email@gmail.com
   MAIL_PASS=your-app-password
   ```

4. **Start MongoDB**

   ```bash
   # If using local MongoDB
   mongod

   # Or use MongoDB Atlas (cloud)
   # Update MONGO_URI in .env with your Atlas connection string
   ```

5. **Run the application**

   ```bash
   # Development mode with hot reload
   npm run dev

   # Production build
   npm run build
   npm start
   ```

The server will start at `http://localhost:3000`

---

## 📚 API Documentation

### Authentication Endpoints

#### Register a new user

```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "freelancer"  // or "client" or "admin"
}
```

#### Verify email

```http
POST /api/auth/verify-email
Content-Type: application/json

{
  "token": "verification-token-from-email"
}
```

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Forgot password

```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}
```

#### Reset password

```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "reset-token-from-email",
  "password": "newpassword123"
}
```

#### Logout

```http
POST /api/auth/logout
```

---

### User Endpoints

#### Get current user profile (with role data)

```http
GET /api/users/me
Cookie: accessToken=<token>
```

**Response:**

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
      "skills": ["JavaScript", "TypeScript"],
      "hourlyRate": 75,
      "availability": "available"
    }
  }
}
```

#### Update profile

```http
PATCH /api/users/update
Cookie: accessToken=<token>
Content-Type: application/json

{
  "name": "John Smith"
}
```

#### Change password

```http
PATCH /api/users/change-password
Cookie: accessToken=<token>
Content-Type: application/json

{
  "oldPassword": "password123",
  "newPassword": "newpassword456"
}
```

#### Update role-specific data

```http
PATCH /api/users/role-data
Cookie: accessToken=<token>
Content-Type: application/json

// For Freelancers:
{
  "skills": ["JavaScript", "TypeScript", "React"],
  "hourlyRate": 75,
  "bio": "Full-stack developer",
  "availability": "available"
}

// For Clients:
{
  "companyName": "Tech Corp",
  "industry": "Technology",
  "website": "https://techcorp.com"
}

// For Admins:
{
  "department": "IT",
  "permissions": ["user.read", "user.write"]
}
```

---

## 🗄️ Database Schema

### Users Collection

```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: "freelancer" | "client" | "admin",
  isVerified: Boolean,
  verificationToken: String,
  verificationExpires: Date,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Freelancers Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User, unique),
  skills: [String],
  hourlyRate: Number,
  portfolio: String,
  bio: String,
  availability: "available" | "busy" | "unavailable",
  completedProjects: Number,
  rating: Number (0-5),
  createdAt: Date,
  updatedAt: Date
}
```

### Clients Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User, unique),
  companyName: String,
  industry: String,
  website: String,
  address: String,
  phone: String,
  projectsPosted: Number,
  totalSpent: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Admins Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User, unique),
  department: String,
  permissions: [String],
  accessLevel: "super" | "standard" | "limited",
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔧 Scripts

```bash
# Development
npm run dev          # Start dev server with hot reload

# Production
npm run build        # Compile TypeScript to JavaScript
npm start            # Run production build

# Migration
npx tsx scripts/migrate-role-data.ts  # Create role records for existing users
```

---

## 🏗️ Architecture

This project uses a **multi-table inheritance pattern** for role-based data:

1. **Common data** (name, email, password) → `users` collection
2. **Role-specific data** → Separate collections (`freelancers`, `clients`, `admins`)
3. **Foreign key relationship** → `userId` links role data to user

### Benefits:

- ✅ Clean separation of concerns
- ✅ Scalable (easy to add new roles)
- ✅ Efficient (only fetch role data when needed)
- ✅ Flexible (each role has unique fields)
- ✅ Type-safe with TypeScript

For detailed architecture documentation, see [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## 📖 Documentation

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Detailed architecture explanation
- **[QUICK_START.md](./QUICK_START.md)** - Quick start guide with examples
- **[app/examples/role-data-examples.ts](./app/examples/role-data-examples.ts)** - Code examples

---

## 🧪 Testing

### Manual Testing with cURL

1. **Register a user**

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

2. **Verify email** (check your email for token)

   ```bash
   curl -X POST http://localhost:3000/api/auth/verify-email \
     -H "Content-Type: application/json" \
     -d '{"token": "YOUR_TOKEN"}'
   ```

3. **Login**

   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -c cookies.txt \
     -d '{
       "email": "test@example.com",
       "password": "password123"
     }'
   ```

4. **Get profile**
   ```bash
   curl -X GET http://localhost:3000/api/users/me \
     -b cookies.txt
   ```

---

## 🔐 Security Best Practices

- ✅ Passwords hashed with bcrypt (10 rounds)
- ✅ JWT tokens with short expiration (15 min access, 7 days refresh)
- ✅ HTTP-only cookies prevent XSS attacks
- ✅ CORS configured for specific origins
- ✅ Helmet.js for security headers
- ✅ Input validation with Zod schemas
- ✅ Environment variables for secrets

---

## 🛠️ Tech Stack

- **Runtime:** Node.js 18+
- **Language:** TypeScript 5.x
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (jsonwebtoken)
- **Validation:** Zod
- **Security:** Helmet, bcrypt, cookie-parser
- **Email:** Nodemailer

---

## 📝 Environment Variables

| Variable              | Description                    | Example                        |
| --------------------- | ------------------------------ | ------------------------------ |
| `PORT`                | Server port                    | `3000`                         |
| `NODE_ENV`            | Environment                    | `development` or `production`  |
| `CLIENT_URL`          | Frontend URL                   | `http://localhost:5173`        |
| `MONGO_URI`           | MongoDB connection string      | `mongodb://localhost:27017/db` |
| `JWT_ACCESS_SECRET`   | Access token secret            | `your-secret-key`              |
| `JWT_REFRESH_SECRET`  | Refresh token secret           | `your-secret-key`              |
| `JWT_ACCESS_EXPIRES`  | Access token expiry (seconds)  | `900` (15 min)                 |
| `JWT_REFRESH_EXPIRES` | Refresh token expiry (seconds) | `604800` (7 days)              |
| `MAIL_HOST`           | SMTP host                      | `smtp.gmail.com`               |
| `MAIL_PORT`           | SMTP port                      | `587`                          |
| `MAIL_USER`           | Email address                  | `your@email.com`               |
| `MAIL_PASS`           | Email password/app password    | `your-password`                |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

Built with ❤️ for scalable role-based authentication systems.

---

## 🙏 Acknowledgments

- Express.js for the web framework
- Mongoose for MongoDB ODM
- JWT for authentication
- TypeScript for type safety

---

## 📞 Support

For questions or issues, please open an issue on GitHub.

---

**Happy Coding! 🚀**
