# 📅 Event Notification System

A full-stack MERN application for creating and managing events with automatic email notifications. Built with React + TypeScript on the frontend and Express + TypeScript on the backend.

## 🚀 Tech Stack

| Layer             | Technology                                              |
| ----------------- | ------------------------------------------------------- |
| **Frontend**      | Vite + React 18 + TypeScript                            |
| **UI Components** | shadcn/ui (Dialog, Form, Button, Card, Input, Textarea) |
| **Styling**       | Tailwind CSS (dark theme)                               |
| **Calendar**      | react-big-calendar + date-fns                           |
| **Data Fetching** | TanStack Query (React Query v5)                         |
| **HTTP Client**   | Axios with JWT interceptor                              |
| **Forms**         | React Hook Form + Zod                                   |
| **Routing**       | React Router v6                                         |
| **Backend**       | Express.js + TypeScript                                 |
| **Database**      | MongoDB + Mongoose                                      |
| **Auth**          | JWT + bcrypt                                            |
| **Email**         | Nodemailer (Ethereal / Mailtrap)                        |
| **Validation**    | express-validator                                       |
| **Monorepo**      | npm workspaces                                          |

---

## 📋 Prerequisites

- **Node.js** v18+ (LTS recommended)
- **npm** v9+
- **MongoDB** v6+ (local) or MongoDB Atlas connection string

---

## ⚙️ Step-by-Step Setup

### 1. Clone the repository

```bash
git clone https://github.com/afrizalmuh/event-notif_system.git
cd event-notif_system
```

### 2. Install dependencies

From the **root** of the monorepo — this installs both `client` and `server` workspaces:

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example server/.env
```

Open `server/.env` and fill in the values (see [Environment Variables](#environment-variables) below).

> **Tip:** For email, use [Ethereal](https://ethereal.email) — it's free and captures emails without sending them for real.

### 4. Start MongoDB

**Option A — Local MongoDB:**

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Or with Docker
docker run -d -p 27017:27017 --name mongo mongo:7
```

**Option B — MongoDB Atlas (cloud):**
Set `MONGODB_URI` in `server/.env` to your Atlas connection string.

### 5. Seed the database

Creates the dummy admin user:

```bash
npm run seed
```

Output:

```
✅ Connected to MongoDB
✅ Dummy user created:
   Email   : admin@example.com
   Password: password123
```

### 6. Start the development servers

```bash
npm run dev
```

This starts both:

- **Backend**: http://localhost:9000
- **Frontend**: http://localhost:3000

---

## 🔐 Demo Login Credentials

| Field    | Value               |
| -------- | ------------------- |
| Email    | `admin@example.com` |
| Password | `password123`       |

---

## 🌐 Environment Variables

### `server/.env`

| Variable         | Description                | Example                                 |
| ---------------- | -------------------------- | --------------------------------------- |
| `PORT`           | Server port                | `9000`                                  |
| `NODE_ENV`       | Environment mode           | `development`                           |
| `MONGODB_URI`    | MongoDB connection string  | `mongodb://localhost:27017/event_notif` |
| `JWT_SECRET`     | Secret key for JWT signing | `super_secret_key_change_me`            |
| `JWT_EXPIRES_IN` | JWT expiry duration        | `1d`                                    |
| `SMTP_HOST`      | SMTP server hostname       | `smtp.ethereal.email`                   |
| `SMTP_PORT`      | SMTP server port           | `587`                                   |
| `SMTP_USER`      | SMTP username              | `your_ethereal_user`                    |
| `SMTP_PASS`      | SMTP password              | `your_ethereal_pass`                    |
| `SMTP_FROM`      | Sender address             | `"No Reply <noreply@example.com>"`      |

---

## 📧 Email Testing Guide

### Option A — Ethereal (Recommended for testing)

Ethereal is a fake SMTP service — emails are captured but never delivered to real inboxes.

1. Go to **https://ethereal.email**
2. Click **"Create Ethereal Account"** — a test account is auto-generated
3. Copy the generated credentials:
   ```
   Host: smtp.ethereal.email
   Port: 587
   User: <generated username>
   Pass: <generated password>
   ```
4. Paste them into `server/.env`
5. Create an event in the app
6. Go back to https://ethereal.email → **Messages** to see the captured email with full HTML preview

### Option B — Mailtrap

1. Sign up at **https://mailtrap.io** (free tier available)
2. Navigate to **Email Testing → Inboxes → SMTP Settings**
3. Copy your SMTP credentials and paste into `server/.env`
4. Sent emails appear in your Mailtrap inbox dashboard

> **Note:** Email failures do **not** rollback the event creation. If email sending fails, the event is still saved and the API response will include `"emailSent": false` and an `"emailError"` message.

---

## 🗄️ MongoDB Setup

### Local Installation

**macOS (Homebrew):**

```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```

**Ubuntu:**

```bash
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Docker:**

```bash
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -v mongodb_data:/data/db \
  mongo:7.0
```

### MongoDB Atlas (Cloud)

1. Create a free account at https://www.mongodb.com/atlas
2. Create a cluster (free M0 tier available)
3. Click **Connect → Drivers → Node.js** and copy the connection string
4. Set `MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/technical-test?retryWrites=true&w=majority`

---

## 📡 API Endpoints

### Authentication

| Method | Endpoint           | Auth Required | Description                              |
| ------ | ------------------ | :-----------: | ---------------------------------------- |
| `POST` | `/api/auth/login`  |      ❌       | Login with email + password, returns JWT |
| `POST` | `/api/auth/logout` |      ✅       | Logout, records activity log             |

**POST `/api/auth/login`**

```json
// Request
{
  "email": "admin@example.com",
  "password": "password123"
}

// Response 200
{
  "token": "eyJhbGci...",
  "user": { "id": "...", "email": "admin@example.com" }
}
```

### Events

| Method   | Endpoint          | Auth Required | Description               |
| -------- | ----------------- | :-----------: | ------------------------- |
| `GET`    | `/api/events`     |      ✅       | List all events           |
| `GET`    | `/api/events/:id` |      ✅       | Get a single event        |
| `POST`   | `/api/events`     |      ✅       | Create event + send email |
| `PUT`    | `/api/events/:id` |      ✅       | Update event              |
| `DELETE` | `/api/events/:id` |      ✅       | Delete event              |

**POST `/api/events`**

```json
// Request
{
  "email": "recipient@example.com",
  "date": "2025-12-25",
  "description": "Christmas party planning meeting"
}

// Response 201
{
  "_id": "...",
  "email": "recipient@example.com",
  "date": "2025-12-25T00:00:00.000Z",
  "description": "Christmas party planning meeting",
  "createdAt": "...",
  "updatedAt": "...",
  "emailSent": true,
  "emailError": null
}
```

**Error Response Shape:**

```json
{
  "message": "Validation failed",
  "errors": {
    "email": ["Valid email is required"],
    "date": ["Date must be in YYYY-MM-DD format"]
  }
}
```

---

## 📁 Project Structure

```
event-notif_system/
├── .env.example              # Environment variable template
├── .gitignore
├── package.json              # Root — npm workspaces + scripts
├── README.md
│
├── client/                   # Frontend (Vite + React + TypeScript)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── src/
│       ├── main.tsx          # Entry point — QueryClient, BrowserRouter, Toaster
│       ├── App.tsx           # Router with protected routes
│       ├── index.css         # Global styles + Big Calendar dark theme
│       ├── types/
│       │   └── index.ts      # Shared TypeScript interfaces
│       ├── lib/
│       │   ├── axios.ts      # Axios instance with JWT interceptor
│       │   └── utils.ts      # cn() utility
│       ├── hooks/
│       │   ├── useAuth.ts    # useLogin, useLogout
│       │   └── useEvents.ts  # useEvents, useCreateEvent, useUpdateEvent, useDeleteEvent
│       ├── pages/
│       │   ├── LoginPage.tsx
│       │   └── DashboardPage.tsx
│       └── components/
│           ├── ProtectedRoute.tsx
│           ├── CreateEventModal.tsx
│           ├── EventDetailModal.tsx
│           └── ui/           # shadcn/ui components
│               ├── button.tsx
│               ├── card.tsx
│               ├── dialog.tsx
│               ├── form.tsx
│               ├── input.tsx
│               ├── label.tsx
│               └── textarea.tsx
│
└── server/                   # Backend (Express + TypeScript)
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── index.ts          # Express app + server startup
        ├── config/
        │   ├── index.ts      # All env config
        │   └── database.ts   # MongoDB connection
        ├── models/
        │   ├── User.ts
        │   ├── Event.ts
        │   └── ActivityLog.ts
        ├── controllers/
        │   ├── authController.ts
        │   └── eventController.ts
        ├── routes/
        │   ├── authRoutes.ts
        │   └── eventRoutes.ts
        ├── middleware/
        │   ├── auth.ts       # JWT middleware
        │   └── errorHandler.ts
        ├── services/
        │   └── emailService.ts  # Nodemailer + HTML email builder
        ├── scripts/
        │   └── seed.ts       # Database seeder
        └── types/
            └── index.ts      # Shared TypeScript types
```

---

## 📜 Available Scripts

| Script               | Description                                      |
| -------------------- | ------------------------------------------------ |
| `npm run dev`        | Start both client and server in development mode |
| `npm run dev:server` | Start only the backend                           |
| `npm run dev:client` | Start only the frontend                          |
| `npm run seed`       | Seed the database with the dummy admin user      |
| `npm run build`      | Build both client and server for production      |

---

## 🏗️ Architecture Notes

- **Email failures are non-blocking**: if SMTP fails, the event is still created and saved. The API response includes `emailSent: false` and a log message.
- **Activity logging**: every login and logout is recorded in the `ActivityLog` collection with `{ userId, action, timestamp }`.
- **JWT**: stored in `localStorage`, attached via Axios request interceptor. 401 responses trigger automatic redirect to `/login`.
- **Strict TypeScript**: both workspaces use `"strict": true` in their tsconfigs.
