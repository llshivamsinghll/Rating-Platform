# Ratings Platform - Full Stack Application

A comprehensive store rating system built with React, Express.js, and PostgreSQL featuring role-based access control and a professional grey-green UI theme.

---

##  Quick Start for Assignment Testers (5 minutes)

### **Prerequisites**
- Node.js installed
- PostgreSQL installed and running

### **Setup Commands**
```bash
# 1. Create database
createdb ratings_platform

# 2. Setup backend
cd backend
npm install
# Create backend/.env with your database credentials (see below)
npm run migrate
npm run seed
npm run dev

# 3. Setup frontend (in new terminal)
cd frontend
npm install
# Create frontend/.env (see below)
npm start
```

### **Environment Files**

**backend/.env:**
```
PORT=4000
DATABASE_URL=postgresql://your_username:your_password@localhost:5432/ratings_platform
JWT_SECRET=any-secret-key-here
NODE_ENV=development
```

**frontend/.env:**
```
REACT_APP_API_URL=http://localhost:4000/api
```

### **Ready-to-Use Test Accounts**

| Login | Password | What You Can Test |
|-------|----------|-------------------|
| **admin@ratings.com** | Admin@123 | Create users/stores, view dashboard |
| **owner1@store.com** | Owner@123 | View your store, see ratings received |
| **user1@example.com** | User@123 | Rate any store, update ratings anytime |

### **Quick Test (3 minutes)**

1. **Test Admin:** Login as admin → Create a new store owner → See store auto-created
2. **Test Owner:** Login as owner1 → View "My Store" → See ratings
3. **Test User:** Login as user1 → Browse stores → Rate a store → Update rating

**That's it!** Everything works out of the box. No complex setup needed.

### **Common Issues (Quick Fixes)**

**Database connection error?**
→ Update `DATABASE_URL` in backend/.env with your PostgreSQL username and password

**Port 4000 already in use?**
→ Change `PORT=4000` to `PORT=5000` in backend/.env

**API calls failing?**
→ Make sure backend is running on http://localhost:4000

**Can't login?**
→ Run `npm run seed` again in backend folder

---

## For Assignment Evaluators - Detailed Testing Flow

### Step-by-Step Testing Process

```
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 1: DATABASE SETUP                       │
└─────────────────────────────────────────────────────────────────┘
                              ↓
```
```bash
# Create PostgreSQL database
createdb ratings_platform
```
```
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 2: BACKEND SETUP                        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
```
```bash
cd backend
npm install
```
```
                              ↓
        Create backend/.env file with:
        ┌────────────────────────────────────────┐
        │ PORT=4000                              │
        │ DATABASE_URL=postgresql://username:    │
        │   password@localhost:5432/             │
        │   ratings_platform                     │
        │ JWT_SECRET=your-secret-key-here        │
        │ NODE_ENV=development                   │
        └────────────────────────────────────────┘
                              ↓
```
```bash
# Run database migrations (creates tables)
npm run migrate
```
```
        Expected Output:
        ┌────────────────────────────────────────┐
        │ ✓ Created users table                  │
        │ ✓ Created stores table                 │
        │ ✓ Created ratings table                │
        │ ✓ Migration completed successfully     │
        └────────────────────────────────────────┘
                              ↓
```
```bash
# Seed database with test accounts and data
npm run seed
```
```
        Expected Output:
        ┌────────────────────────────────────────┐
        │ ✓ Created admin                        │
        │ ✓ Created store owners                 │
        │ ✓ Created stores                       │
        │ ✓ Created normal users                 │
        │ ✓ Created ratings                      │
        │                                        │
        │ Sample accounts:                       │
        │   Admin: admin@ratings.com/Admin@123   │
        │   Owner: owner1@store.com/Owner@123    │
        │   User: user1@example.com/User@123     │
        └────────────────────────────────────────┘
                              ↓
```
```bash
# Start backend server
npm run dev
```
```
        Expected Output:
        ┌────────────────────────────────────────┐
        │ ✓ Database connected successfully      │
        │ ✓ Backend server running on:           │
        │   http://localhost:4000                │
        └────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              STEP 3: FRONTEND SETUP (New Terminal)              │
└─────────────────────────────────────────────────────────────────┘
                              ↓
```
```bash
cd frontend
npm install
```
```
                              ↓
        Create frontend/.env file with:
        ┌────────────────────────────────────────┐
        │ REACT_APP_API_URL=http://localhost:    │
        │   4000/api                             │
        └────────────────────────────────────────┘
                              ↓
```
```bash
# Start frontend development server
npm start
```
```
        Expected Output:
        ┌────────────────────────────────────────┐
        │ ✓ Compiled successfully!               │
        │ ✓ Local: http://localhost:3000         │
        │ ✓ Browser will open automatically      │
        └────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 4: TEST APPLICATION                     │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        Browser opens at http://localhost:3000
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                   TEST 1: ADMIN FEATURES                        │
└─────────────────────────────────────────────────────────────────┘
```
```bash
# Login with Admin Account
Email: admin@ratings.com
Password: Admin@123
```
```
                              ↓
        ┌────────────────────────────────────────┐
        │ ✓ View Dashboard                       │
        │   → Total Users: 6                     │
        │   → Total Stores: 2                    │
        │   → Total Ratings: 5                   │
        │   → User Breakdown: 1 Admin, 2 Owners, │
        │     3 Normal Users                     │
        │                                        │
        │ ✓ Navigate to "Users"                  │
        │   → Click "Create User"                │
        │   → Select role "STORE_OWNER"          │
        │   → Fill form and submit               │
        │   → Store auto-created for owner!      │
        │                                        │
        │ ✓ Navigate to "Stores"                 │
        │   → See new store automatically listed │
        │   → Can manually create more stores    │
        │   → Assign to existing store owners    │
        │                                        │
        │ ✓ Test Search & Pagination             │
        │ ✓ Logout                               │
        └────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                 TEST 2: STORE OWNER FEATURES                    │
└─────────────────────────────────────────────────────────────────┘
```
```bash
# Login with Store Owner Account
Email: owner1@store.com
Password: Owner@123
```
```
                              ↓
        ┌────────────────────────────────────────┐
        │ ✓ Auto-redirect to "My Store"          │
        │   → Store Name: TechHub Store          │
        │   → Average Rating: 4.7 ⭐             │
        │   → Total Ratings: 3                   │
        │                                        │
        │ ✓ View All Ratings Received            │
        │   → User names and ratings visible     │
        │   → Timestamps shown                   │
        │                                        │
        │ ✓ Update Store Details                 │
        │   → Click Edit button                  │
        │   → Change name/email/address          │
        │   → Verify updates saved               │
        │                                        │
        │ ✓ Logout                               │
        └────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                 TEST 3: NORMAL USER FEATURES                    │
└─────────────────────────────────────────────────────────────────┘
```
```bash
# Login with Normal User Account
Email: user1@example.com
Password: User@123
```
```
                              ↓
        ┌────────────────────────────────────────┐
        │ ✓ Browse All Stores                    │
        │   → See TechHub Store & Fresh Mart     │
        │   → Each shows average rating          │
        │   → Your ratings highlighted           │
        │                                        │
        │ ✓ Rate a Store                         │
        │   → Click "Rate Store" button          │
        │   → Modal opens with star selector     │
        │   → Click on 4th star                  │
        │   → Click "Submit Rating"              │
        │   → Modal closes                       │
        │   → Store card updates immediately     │
        │   → Button changes to "Update Rating"  │
        │                                        │
        │ ✓ Update Rating (Unlimited Times)      │
        │   → Click "Update Rating"              │
        │   → Change to 5 stars                  │
        │   → Submit                             │
        │   → Change to 3 stars                  │
        │   → Submit again                       │
        │   → Verify each update saves           │
        │                                        │
        │ ✓ Search Stores                        │
        │   → Type "Tech" in search box          │
        │   → See filtered results               │
        │                                        │
        │ ✓ Logout                               │
        └────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                TEST 4: NEW USER REGISTRATION                    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌────────────────────────────────────────┐
        │ ✓ Click "Sign Up"                      │
        │ ✓ Fill Registration Form:              │
        │   → Name: Test User                    │
        │   → Email: test@example.com            │
        │   → Password: Test@123                 │
        │   → Address: 123 Test St               │
        │                                        │
        │ ✓ Submit Form                          │
        │   → Auto-login after registration      │
        │   → Can browse and rate stores         │
        │                                        │
        │ ✓ Test Validation:                     │
        │   → Short password → Shows error       │
        │   → Invalid email → Shows error        │
        │   → Short name → Shows error           │
        │   → Duplicate email → Shows error      │
        └────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                  ✓ ALL TESTS COMPLETED                          │
│                                                                 │
│  Total Testing Time: ~10 minutes                               │
│  All Features Verified: ✓                                      │
└─────────────────────────────────────────────────────────────────┘
```

### Pre-Seeded Test Accounts

| Role | Email | Password | Purpose |
|------|-------|----------|---------|
| **Admin** | admin@ratings.com | Admin@123 | Manage users/stores, view dashboard |
| **Store Owner 1** | owner1@store.com | Owner@123 | Has "TechHub Store" with 3 ratings |
| **Store Owner 2** | owner2@store.com | Owner@456 | Has "Fresh Mart" with 2 ratings |
| **User 1** | user1@example.com | User@123 | Can rate stores |
| **User 2** | user2@example.com | User@456 | Can rate stores |
| **User 3** | user3@example.com | User@789 | Can rate stores |

**No registration needed - All accounts ready to use!**

**Detailed Test Checklist:** See [TESTING_GUIDE.md](TESTING_GUIDE.md) for complete scenarios.

---

## Features

### **Three User Roles**
- **System Administrator** - Manage users, stores, and view analytics
- **Store Owner** - Manage their own store and view ratings
- **Normal User** - Browse and rate stores

### **Core Functionality**
- JWT-based authentication with role-based access control
- User registration and login for all roles
- Store management (CRUD operations)
- Rating system with unlimited updates
- Search and pagination
- Comprehensive validation (frontend + backend)
- Admin dashboard with statistics
- Professional grey-green UI with SVG icons

---

## Tech Stack

### **Backend**
- Node.js + Express.js
- TypeScript
- PostgreSQL (with pg)
- bcrypt (password hashing)
- jsonwebtoken (JWT authentication)
- CORS enabled

### **Frontend**
- React 18.2.0
- TypeScript
- React Router v6
- Axios (API calls)
- Context API (state management)
- CSS3 (grey-green theme)

---

## Prerequisites

- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn**

---

## Quick Start

### **1. Clone the Repository**
```bash
git clone <repository-url>
cd Roxiler
```

### **2. Database Setup**

Create a PostgreSQL database:
```sql
CREATE DATABASE ratings_platform;
```

### **3. Backend Setup**

```bash
cd backend
npm install
```

Create `.env` file in `backend/` directory:
```env
PORT=4000
DATABASE_URL=postgresql://username:password@localhost:5432/ratings_platform
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

Run database migrations and seed:
```bash
npm run migrate
npm run seed
```

Start backend server:
```bash
npm run dev
```

Backend will run on: `http://localhost:4000`

### **4. Frontend Setup**

```bash
cd frontend
npm install
```

Create `.env` file in `frontend/` directory:
```env
REACT_APP_API_URL=http://localhost:4000/api
```

Start frontend:
```bash
npm start
```

Frontend will run on: `http://localhost:3000`

---

## Pre-Created Test Accounts

**All accounts ready after running `npm run seed`**

| Email | Password | Role | What's Included |
|-------|----------|------|-----------------|
| admin@ratings.com | Admin@123 | Admin | Full access to everything |
| owner1@store.com | Owner@123 | Store Owner | Has "TechHub Store" with 3 ratings |
| owner2@store.com | Owner@456 | Store Owner | Has "Fresh Mart" with 2 ratings |
| user1@example.com | User@123 | Normal User | Can rate stores |
| user2@example.com | User@456 | Normal User | Can rate stores |
| user3@example.com | User@789 | Normal User | Can rate stores |

---

## Simple Testing Steps

**1. Admin Test (Create Users & Stores)**
- Login: `admin@ratings.com` / `Admin@123`
- Click "Users" → "Create User" → Select "STORE_OWNER" → Store auto-created!
- Click "Stores" → See all stores with ratings

**2. Store Owner Test (Manage Store)**
- Login: `owner1@store.com` / `Owner@123`
- View your store details and ratings received
- Update store information

**3. User Test (Rate Stores)**
- Login: `user1@example.com` / `User@123`
- Browse stores → Click "Rate Store" → Select stars → Submit
- Update your rating anytime (unlimited updates)

**4. Registration Test**
- Click "Sign Up" → Register → Auto-login → Start rating stores

---

## Project Structure

```
Roxiler/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Request handlers
│   │   ├── services/         # Business logic
│   │   ├── routes/           # API routes
│   │   ├── middleware/       # Auth middleware
│   │   ├── db/              # Database setup & migrations
│   │   ├── types/           # TypeScript interfaces
│   │   └── utils/           # Validation & helpers
│   ├── .env                 # Environment variables
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── contexts/        # React Context (Auth)
│   │   ├── pages/          # Page components
│   │   │   ├── admin/      # Admin pages
│   │   │   ├── owner/      # Store owner pages
│   │   │   └── user/       # User pages
│   │   ├── services/       # API service layer
│   │   ├── types/          # TypeScript interfaces
│   │   └── utils/          # Validation helpers
│   ├── .env                # Environment variables
│   ├── package.json
│   └── tsconfig.json
│
└── README.md              # This file
```

---

## API Endpoints

### **Authentication**
- `POST /api/auth/register` - Register new normal user
- `POST /api/auth/login` - Login (all roles)
- `POST /api/auth/change-password` - Change password (authenticated)
- `GET /api/auth/me` - Get current user info

### **Admin (SYSTEM_ADMIN only)**
- `GET /api/admin/dashboard` - Get dashboard statistics
- `POST /api/admin/users` - Create user (any role)
- `GET /api/admin/users` - List all users with pagination
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `POST /api/admin/stores` - Create store
- `GET /api/admin/stores` - List all stores with pagination
- `PUT /api/admin/stores/:id` - Update store
- `DELETE /api/admin/stores/:id` - Delete store

### **Stores (Public/Authenticated)**
- `GET /api/stores` - List stores (shows user ratings if authenticated)
- `GET /api/stores/:id` - Get store details
- `GET /api/stores/my-store` - Get store owner's store (STORE_OWNER)
- `POST /api/stores/my-store` - Create store (STORE_OWNER)
- `PUT /api/stores/my-store` - Update store (STORE_OWNER)
- `DELETE /api/stores/my-store` - Delete store (STORE_OWNER)

### **Ratings (NORMAL_USER only)**
- `POST /api/ratings` - Submit rating (auto-updates if exists)
- `PUT /api/ratings/:id` - Update rating
- `GET /api/ratings/my-store` - Get ratings for store owner's store (STORE_OWNER)

---

## UI Features

### **Color Scheme**
- Primary Green: `#10B981`
- Grey Tones: `#374151`, `#4B5563`, `#6B7280`
- Borders: `#D1D5DB`
- Background: `#F3F4F6`

### **Components**
- Professional navigation bar with role-based menu
- Responsive grid layouts
- Interactive star ratings (SVG-based)
- Modal dialogs with backdrop blur
- Form validation with error messages
- Loading spinners
- Pagination controls
- Search functionality

---

## Security Features

- Password hashing with bcrypt (10 rounds)
- JWT token-based authentication
- Role-based access control (RBAC)
- Protected routes (frontend + backend)
- Input validation on both client and server
- SQL injection prevention (parameterized queries)
- CORS configuration

---

## Validation Rules

### **Password Requirements**
- 8-16 characters
- At least 1 uppercase letter
- At least 1 special character: `!@#$%^&*(),.?":{}|<>`

### **User Fields**
- Name: 3-60 characters
- Email: Valid email format
- Address: Max 400 characters (optional)

### **Store Fields**
- Name: 3-60 characters
- Email: Valid email format
- Address: Max 400 characters (optional)

### **Rating**
- Integer between 1-5
- Unlimited updates allowed

---

## Database Schema

### **Users Table**
```sql
id, name, email, password (hashed), address, role, created_at, updated_at
```

### **Stores Table**
```sql
id, name, email, address, owner_id (FK -> users), created_at, updated_at
```

### **Ratings Table**
```sql
id, user_id (FK -> users), store_id (FK -> stores), rating (1-5), created_at, updated_at
```

---

## Testing Instructions for Evaluators

### **No Registration Required - Use Pre-seeded Accounts**

All functionality can be tested immediately after running `npm run seed`. The database is pre-populated with:
- 1 System Admin
- 2 Store Owners (each with their own store)
- 3 Normal Users
- Sample ratings

### **Test Scenarios:**

#### **Scenario 1: Admin Features (admin@ratings.com / Admin@123)**
1. Login as admin
2. Dashboard shows: Total users, stores, ratings, user breakdown by role
3. Navigate to "Users" - Create new user (test all 3 roles)
   - When creating STORE_OWNER, a store is automatically created with name "[Name]'s Store"
4. Navigate to "Stores" - View auto-created stores or manually create additional ones
5. View/Edit/Delete users and stores

#### **Scenario 2: Store Owner Features (owner1@store.com / Owner@123)**
1. Login as store owner
2. Automatic redirect to "My Store" page
3. View store details (TechHub Store)
4. See all ratings received with user details
5. View average rating and total ratings count
6. Update store information (name, email, address)

#### **Scenario 3: Normal User Features (user1@example.com / User@123)**
1. Login as normal user
2. Browse all stores with pagination
3. Search stores by name
4. Click "Rate Store" button
5. Select 1-5 stars in modal
6. Submit rating - See updated average immediately
7. Click "Update Rating" - Change rating unlimited times
8. Each update reflects in real-time

#### **Scenario 4: New User Registration**
1. Logout from any account
2. Click "Sign Up" / "Create Account"
3. Register with:
   - Name: John Doe (3-60 chars)
   - Email: john@test.com
   - Password: Test@123 (8-16 chars, 1 uppercase, 1 special char)
   - Address: Optional
4. Auto-login after registration
5. Test rating functionality

---

## Deployment

### **Backend**
1. Set `NODE_ENV=production` in `.env`
2. Update `JWT_SECRET` with a strong secret
3. Configure production database URL
4. Run `npm run build`
5. Deploy build artifacts

### **Frontend**
1. Update `REACT_APP_API_URL` to production API URL
2. Run `npm run build`
3. Deploy `build/` folder to hosting service

---

## Scripts

### **Backend**
```bash
npm run dev          # Start development server with nodemon
npm run build        # Compile TypeScript to JavaScript
npm start            # Start production server
npm run migrate      # Run database migrations
npm run seed         # Seed database with sample data
```

### **Frontend**
```bash
npm start            # Start development server
npm run build        # Build for production
npm test             # Run tests
```

---

## Troubleshooting

### **Database Connection Issues**
- Verify PostgreSQL is running
- Check DATABASE_URL in `.env`
- Ensure database exists: `CREATE DATABASE ratings_platform;`

### **Port Already in Use**
- Backend: Change `PORT` in backend `.env`
- Frontend: React will prompt to use different port

### **CORS Errors**
- Verify frontend URL is allowed in backend CORS config
- Check `REACT_APP_API_URL` in frontend `.env`

### **Authentication Issues**
- Clear browser localStorage
- Verify JWT_SECRET is set in backend `.env`
- Check token expiry (default: 7 days)

---

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit pull request

---

## License

This project is open source and available under the MIT License.

---

## Support

For issues and questions:
- Create an issue on GitHub
- Contact: support@example.com

---

## Future Enhancements

- Email verification on registration
- Password reset functionality
- Store images/logos
- Review comments with ratings
- Store categories and filtering
- Analytics charts for store owners
- Export ratings to CSV
- Multi-language support

---

**Built using React, Express.js, and PostgreSQL**
