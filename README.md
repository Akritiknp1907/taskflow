# TaskFlow - Team Task Manager (Full-Stack)

TaskFlow is a modern, responsive, full-stack Team Task Manager. It allows teams to create project workspaces, add members, assign tasks with due dates/priority, track progress on a Kanban board, and communicate through comment threads—backed by role-based access controls (**Project Creator/Admin** vs. **Member**).

🚀 **Live on Railway:** Follow the deployment section below to launch it instantly in one click.

---

## 🎨 Premium Design System & Aesthetics
- **Sleek Dark Theme:** Curated deep color palette (Indigo, Purple, Emerald, and Slate) avoiding browser defaults.
- **Glassmorphism:** Frosted panel overlays with subtle thin borders and micro-drop shadows.
- **Visual Cues:** High-priority glow highlights, overdue clocks, and color-coded status circles.
- **Micro-Animations:** Fluid layout entries, scale transitions on modal popups, and smooth card hover animations.

---

## ⚙️ Architecture & Features

### 1. Database (MongoDB + Mongoose)
- **User Schema:** Secure registration, login credentials hashing (using `bcryptjs`), and automated avatar generator.
- **Project Schema:** Tracks details, owner references, and team directory mapping with project-level roles (`Admin`/`Member`).
- **Task Schema:** Status boards columns configuration, deadlines, priority level, assignees, and commenting arrays.

### 2. REST API & Role-Based Permissions
- **Auth Service:** `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, and `/api/auth/users/search`.
- **Project Service:** Project CRUD and Member invitation.
- **Task Service:** CRUD operations and Comment threads.
- **Permissions Control:**
  - Only project **Admins** can create tasks, delete tasks, change metadata (due dates/assignee), and manage member roles.
  - **Members** can view the board, add comments, and move tasks between board columns (Todo $\rightarrow$ In Progress $\rightarrow$ In Review $\rightarrow$ Completed).

---

## 📦 How to Run Locally

### Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or an Atlas cluster connection string)

### Step 1: Install Dependencies
From the root directory, run:
```bash
npm run bootstrap
```
*(This will install backend and frontend node packages).*

### Step 2: Configure Environment Variables
Create a file named `.env` inside the `backend` folder:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=any_strong_jwt_signing_key_here
NODE_ENV=development
```

### Step 3: Run the Application
You can run in two modes:

#### Option A: Split Development Mode (Hot Reloading Frontend + Backend)
1. Start the API backend:
   ```bash
   cd backend
   npm run dev
   ```
2. Start the Vite React frontend:
   ```bash
   cd frontend
   npm run dev
   ```
   *The frontend runs on `http://localhost:5173` and automatically proxies `/api` calls to port 5000.*

#### Option B: Unified Production Mode (Express serving React Static files)
1. Build the frontend and run:
   ```bash
   npm run build
   npm start
   ```
2. Open `http://localhost:5000` in your browser. The Express server serves the React production build from `frontend/dist`.

---

## 🌐 Deployment to Railway (Unified Container)

This project is pre-configured for a seamless single-service deploy on **Railway** using the unified serving configuration.

1. **Create Repository:** Push this repository to your GitHub account.
2. **Setup Railway Project:**
   - Log into [Railway.app](https://railway.app/).
   - Click **New Project** $\rightarrow$ **Deploy from GitHub repo** $\rightarrow$ select your repository.
3. **Provision Database:**
   - On the Railway board, click **New** $\rightarrow$ **Database** $\rightarrow$ **Add MongoDB**.
4. **Link Variables:**
   - Select your deployment container, navigate to the **Variables** tab, and add:
     - `MONGODB_URI`: `${{MONGODB_URL}}` (Railway will automatically replace this with your database connector)
     - `JWT_SECRET`: `your-strong-production-key`
     - `NODE_ENV`: `production`
5. **Auto-Build & Launch:**
   - Railway will trigger a build, run the root package manager's custom `build` script (compiling the React static files), and execute the `start` script.
   - Go to your service's **Settings** tab and generate a domain URL. Your app is live!
