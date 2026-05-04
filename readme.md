# 🚀 TeamFlow — Team Task Manager

A production-ready full-stack Team Task Manager with role-based access control (Admin/Member), built with Node.js, Express, MongoDB, React, and Tailwind CSS.

---

## 📸 Features

- **Authentication** — JWT-based login/signup with bcrypt password hashing
- **Role-Based Access Control** — Admin and Member roles with different permissions
- **Project Management** — Create, update, delete projects with team members and color coding
- **Task Management** — Full CRUD with priority, status, due dates, and assignment
- **Dashboard Analytics** — Stats on projects, tasks, completion rate, overdue items
- **Responsive UI** — Mobile-first design with Tailwind CSS

---

## 🗂 Folder Structure

```
team-task-manager/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Register, login, getMe, getAllUsers
│   │   ├── projectController.js# CRUD for projects
│   │   └── taskController.js   # CRUD for tasks + dashboard stats
│   ├── middleware/
│   │   ├── auth.js             # JWT protect + authorize middleware
│   │   └── errorHandler.js     # Global error handler
│   ├── models/
│   │   ├── User.js             # User schema (name, email, role, password)
│   │   ├── Project.js          # Project schema (name, members, tasks)
│   │   └── Task.js             # Task schema (title, status, priority, dueDate)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   └── taskRoutes.js
│   ├── utils/
│   │   └── seedData.js         # Demo data seeder
│   ├── .env.example
│   ├── package.json
│   └── server.js               # Express entry point
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/
    │   │   │   └── AppLayout.jsx   # Sidebar + navigation
    │   │   └── ui/
    │   │       └── Modal.jsx       # Reusable modal
    │   ├── context/
    │   │   └── AuthContext.jsx     # Global auth state
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── ProjectsPage.jsx
    │   │   ├── ProjectDetailPage.jsx
    │   │   └── TasksPage.jsx
    │   ├── services/
    │   │   └── api.js              # Axios instance + API functions
    │   ├── App.jsx                 # Router setup
    │   ├── main.jsx
    │   └── index.css               # Tailwind + custom styles
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 🗄 Database Schema (ER Diagram)

```
Users
├── _id: ObjectId
├── name: String
├── email: String (unique)
├── password: String (hashed)
├── role: enum['admin', 'member']
├── isActive: Boolean
└── timestamps

Projects
├── _id: ObjectId
├── name: String
├── description: String
├── createdBy: ref → Users._id
├── members: [ref → Users._id]
├── status: enum['active','completed','on-hold','archived']
├── color: String
├── dueDate: Date
└── timestamps

Tasks
├── _id: ObjectId
├── title: String
├── description: String
├── project: ref → Projects._id  ← belongs to one project
├── assignedTo: ref → Users._id  ← assigned to one user
├── createdBy: ref → Users._id
├── status: enum['pending','in-progress','completed']
├── priority: enum['low','medium','high']
├── dueDate: Date
├── completedAt: Date
└── timestamps
```

**Relationships:**
- A **User** can create many **Projects** (one-to-many)
- A **Project** has many **Members** (many-to-many via array)
- A **Project** has many **Tasks** (one-to-many)
- A **Task** belongs to one **Project** and is assigned to one **User**

---

## 🔌 API Documentation

### Base URL: `http://localhost:5000/api`

### Auth Routes
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register new user |
| POST | `/auth/login` | Public | Login + get JWT |
| GET | `/auth/me` | Private | Get current user |
| GET | `/auth/users` | Admin | Get all users |

### Project Routes
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/projects` | Admin | Create project |
| GET | `/projects` | Private | Get all projects |
| GET | `/projects/:id` | Private | Get project + tasks |
| PUT | `/projects/:id` | Admin | Update project |
| DELETE | `/projects/:id` | Admin | Delete project + tasks |

### Task Routes
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/tasks` | Admin | Create task |
| GET | `/tasks` | Private | Get tasks (filtered) |
| GET | `/tasks/dashboard` | Private | Get dashboard stats |
| PUT | `/tasks/:id` | Private* | Update task |
| DELETE | `/tasks/:id` | Admin | Delete task |

> *Members can only update `status` of their own tasks. Admins can update everything.

### Query Parameters for GET /tasks
- `?status=pending` / `in-progress` / `completed`
- `?priority=low` / `medium` / `high`
- `?project=<projectId>`
- `?assignedTo=<userId>` (admin only)

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)
- Git

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/team-task-manager.git
cd team-task-manager
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### 3. Frontend setup
```bash
cd ../frontend
npm install
cp .env.example .env
# Edit .env if backend is not on localhost:5000
npm run dev
```

### 4. Seed demo data
```bash
cd backend
npm run seed
```

### Demo Accounts (after seeding)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | password123 |
| Member | alice@example.com | password123 |
| Member | bob@example.com | password123 |
| Member | carol@example.com | password123 |

---

## 🌐 Deployment

### Backend → Railway
1. Push backend folder to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add environment variables in Railway dashboard:
   ```
   MONGODB_URI=your_mongodb_atlas_uri
   JWT_SECRET=your_random_secret_key
   JWT_EXPIRE=7d
   NODE_ENV=production
   FRONTEND_URL=https://your-vercel-app.vercel.app
   ```
4. Railway auto-detects Node.js and runs `npm start`

### Frontend → Vercel
1. Push frontend folder to GitHub (or use root with `frontend/` subfolder)
2. Go to [vercel.com](https://vercel.com) → New Project → Import GitHub repo
3. Set **Root Directory** to `frontend`
4. Add environment variable:
   ```
   VITE_API_URL=https://your-railway-app.railway.app/api
   ```
5. Deploy!

---

## 🔐 Environment Variables

### Backend `.env`
```env
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/teamflow
JWT_SECRET=change_this_to_a_random_32+_char_string
JWT_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🛡 Role-Based Access Control

| Feature | Admin | Member |
|---------|-------|--------|
| View dashboard | ✅ | ✅ (own stats) |
| View all projects | ✅ | ❌ |
| View assigned projects | ✅ | ✅ |
| Create project | ✅ | ❌ |
| Edit/delete project | ✅ | ❌ |
| Add/remove members | ✅ | ❌ |
| Create task | ✅ | ❌ |
| Edit task (all fields) | ✅ | ❌ |
| Update task status | ✅ | ✅ (own tasks) |
| Delete task | ✅ | ❌ |
| View all users | ✅ | ❌ |

---

## 🧪 Testing Guide

### Test Auth
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"password123","role":"admin"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'
```

### Test with Token
```bash
# Replace TOKEN with the JWT from login response
curl http://localhost:5000/api/projects \
  -H "Authorization: Bearer TOKEN"
```

### Test Dashboard
```bash
curl http://localhost:5000/api/tasks/dashboard \
  -H "Authorization: Bearer TOKEN"
```

---

## 🏗 Architecture

```
Client (React/Vite)
    ↓ Axios + JWT
Express.js API
    ↓ Mongoose
MongoDB Atlas
```

**Design Patterns:**
- MVC (Model-View-Controller) on the backend
- Context API for state management on frontend
- JWT stateless authentication
- Role middleware for route protection

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router v6 |
| Styling | Tailwind CSS 3 |
| HTTP | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Validation | express-validator |