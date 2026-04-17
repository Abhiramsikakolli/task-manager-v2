# Taskr v2 — Full Stack Task Manager with Auth

A full-stack Task Manager with real user authentication, MongoDB database, and JWT-based sessions.

---

## Stack

| Layer      | Tech                              |
|------------|-----------------------------------|
| Frontend   | React 18, plain CSS               |
| Backend    | Node.js, Express                  |
| Database   | MongoDB Atlas                     |
| Auth       | JWT + bcryptjs                    |
| Deployment | Render (backend) + Vercel (frontend) |

---

## Project Structure

```
task-manager-v2/
├── backend/
│   ├── src/
│   │   ├── index.js            # Express entry point
│   │   ├── db.js               # MongoDB connection
│   │   ├── middleware/
│   │   │   └── auth.js         # JWT middleware
│   │   ├── models/
│   │   │   ├── User.js         # User schema
│   │   │   └── Task.js         # Task schema (linked to user)
│   │   └── routes/
│   │       ├── auth.js         # POST /auth/signup, /auth/login
│   │       └── tasks.js        # GET/POST/PATCH/DELETE /tasks
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.js              # Auth + Task UI
    │   ├── api.js              # Fetch wrapper with JWT
    │   └── index.css
    └── package.json
```

---

## Local Setup

### 1. MongoDB Atlas
1. Go to https://cloud.mongodb.com and create a free account
2. Create a new cluster (free tier)
3. Click **Connect** → **Connect your application**
4. Copy the connection string — it looks like:
   `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/taskr`

### 2. Backend

```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI and JWT_SECRET in .env
npm install
npm start
# Runs on http://localhost:3001
```

### 3. Frontend

```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
# Proxies /tasks and /auth to localhost:3001
```

---

## Deployment

### Backend → Render (free)

1. Push your code to GitHub
2. Go to https://render.com → New → Web Service
3. Connect your GitHub repo, select the `backend` folder
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `node src/index.js`
6. Add environment variables:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = any long random string
7. Deploy — Render gives you a URL like `https://taskr-api.onrender.com`

### Frontend → Vercel (free)

1. Go to https://vercel.com → New Project → Import your GitHub repo
2. Set **Root Directory** to `frontend`
3. Add environment variable:
   - `REACT_APP_API_URL` = your Render backend URL (e.g. `https://taskr-api.onrender.com`)
4. In `frontend/src/api.js`, update the base URLs:
   ```js
   const BASE_TASKS = `${process.env.REACT_APP_API_URL}/tasks`;
   const BASE_AUTH  = `${process.env.REACT_APP_API_URL}/auth`;
   ```
5. Deploy — Vercel gives you a live URL

---

## API Reference

### Auth
| Method | Endpoint       | Body                          | Description     |
|--------|----------------|-------------------------------|-----------------|
| POST   | /auth/signup   | `{ name, email, password }`   | Register user   |
| POST   | /auth/login    | `{ email, password }`         | Login user      |

Both return: `{ token, user: { id, name, email } }`

### Tasks (all require `Authorization: Bearer <token>`)
| Method | Endpoint     | Description              |
|--------|--------------|--------------------------|
| GET    | /tasks       | Get current user's tasks |
| POST   | /tasks       | Create a task            |
| PATCH  | /tasks/:id   | Update title/notes/status|
| DELETE | /tasks/:id   | Delete a task            |

---

## Features

- ✅ Signup & Login with JWT (7-day session)
- ✅ Each user sees only their own tasks
- ✅ Create, complete, edit, delete tasks
- ✅ Notes field (up to 2048 characters)
- ✅ Filter by all / incomplete / completed
- ✅ Persistent session (token in localStorage)
- ✅ Loading & error states
- ✅ Deployment-ready (Render + Vercel)

---

## Assumptions & Trade-offs

- JWT stored in localStorage — simple and sufficient for this scope; httpOnly cookies would be more secure in production
- No email verification — out of scope for this exercise
- MongoDB Atlas free tier used — zero infrastructure cost, good for demos
- Password minimum 6 characters — basic validation, bcrypt handles secure hashing
