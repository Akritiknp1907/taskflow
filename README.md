# TaskFlow - Team Task Manager

TaskFlow is a full-stack team task management application designed to help teams collaborate efficiently. Users can create projects, invite members, assign tasks, track progress, and communicate through task comments.

The application provides a clean and responsive interface along with secure authentication and role-based permissions.

---

# Features

* User Authentication (Register and Login)
* Secure Password Hashing using bcryptjs
* JWT-Based Authentication
* Create and Manage Projects
* Add Team Members
* Role-Based Access Control
* Create, Edit, Delete, and Assign Tasks
* Task Priority and Due Dates
* Kanban Workflow Management
* Task Comments and Collaboration
* Responsive User Interface
* MongoDB Database Integration

---

# Tech Stack

## Frontend

* React.js
* Vite
* CSS

## Backend

* Node.js
* Express.js

## Database

* MongoDB
* Mongoose

## Authentication

* JWT
* bcryptjs

---

# Folder Structure

```bash
taskflow/
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── .env
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── dist/
│
├── package.json
└── README.md
```

---

# Installation and Setup

## Prerequisites

Before running the project, make sure you have installed:

* Node.js (v18 or above)
* MongoDB (Local MongoDB or MongoDB Atlas)

---

# Clone the Repository

```bash
git clone <your_repository_link>
cd taskflow
```

---

# Install Dependencies

Install all frontend and backend dependencies:

```bash
npm run bootstrap
```

---

# Configure Environment Variables

Create a `.env` file inside the `backend` folder and add the following:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
NODE_ENV=development
```

Example:

```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/taskflow
JWT_SECRET=mySecretKey123
NODE_ENV=development
```

---

# Running the Application

## Start Backend Server

```bash
cd backend
npm run dev
```

The backend server runs on:

```bash
http://localhost:5000
```

---

## Start Frontend Server

Open another terminal and run:

```bash
cd frontend
npm run dev
```

The frontend runs on:

```bash
http://localhost:5173
```

---

# Production Mode

To build and run the complete application in production mode:

```bash
npm run build
npm start
```

The application will run on:

```bash
http://localhost:5000
```

---

# API Endpoints

## Authentication

```bash
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
GET  /api/auth/users/search
```

---

## Projects

```bash
POST   /api/projects
GET    /api/projects
PUT    /api/projects/:id
DELETE /api/projects/:id
```

---

## Tasks

```bash
POST   /api/tasks
GET    /api/tasks
PUT    /api/tasks/:id
DELETE /api/tasks/:id
```

---

# User Roles

## Admin

Admins can:

* Create Projects
* Add Members
* Create Tasks
* Delete Tasks
* Assign Tasks
* Manage Due Dates and Priorities

---

## Member

Members can:

* View Tasks
* Move Tasks Between Columns
* Add Comments
* Track Progress

---

# Task Workflow

Tasks move through the following workflow stages:

```text
Todo → In Progress → In Review → Completed
```

---

# Database

* MongoDB Atlas Cloud Database

---


The application can be deployed on:

* Railway
* Render
* Vercel
* Netlify

For database hosting, MongoDB Atlas is recommended.

---

# Security Features

* Password Hashing using bcryptjs
* JWT Authentication
* Protected API Routes
* Role-Based Authorization

---

# Future Improvements

* Real-Time Notifications
* File Attachments
* Activity Logs
* Email Notifications
* Team Chat Integration

---

# Author

Akriti Srivastava

GitHub: https://github.com/Akritiknp1907
