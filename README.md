# WriteFlow — Writing Request Management Platform (MERN Stack)

A full-stack, production-ready MERN (MongoDB, Express.js, React, Node.js) web application for managing client writing requests. Clients submit structured writing briefs, attach reference documents, track request status, view assigned delivery dates, and communicate directly with administrators. Administrators review requests, assign or update deadlines, manage statuses, reject requests with feedback, and collaborate via per-request conversations.

---

## Table of Contents

1. [Features](#features)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Environment Configuration](#environment-configuration)
6. [Installation & Running Locally](#installation--running-locally)
7. [Database Models](#database-models)
8. [API Documentation](#api-documentation)
9. [Security Highlights](#security-highlights)

---

## Features

### Client Portal
- **Secure Authentication:** Registration (name, email, phone, password), login, logout, and persistent sessions via HTTP-only JWT cookies.
- **Client Dashboard:** Summary statistics (Total, Pending, In Progress, Completed), recent requests table, and latest admin messages feed.
- **Submit Writing Request:** Structured form with title, 7 writing categories, detailed description, word count, multi-file reference attachments, preferred delivery date, and additional instructions. Generates a unique `REQ-YYYYMMDD-XXXXX` identifier.
- **Request Tracking & History:** Filterable/searchable request list, status badges, status audit timeline, assigned delivery date visibility, and rejection feedback banner.
- **Per-Request Messaging:** View conversation history with timestamps, sender role badges, unread indicators, file attachments, and mark-as-read controls.

### Admin Console
- **Admin Overview Dashboard:** Total, Pending, In Progress, Completed, and New (last 7 days) request metrics, plus unread client message count and total clients count.
- **Request Management Queue:** Search by request ID, title, category, or client; filter by status and category; sort by submission, preferred, or assigned delivery date; server-side pagination.
- **Full Request Lifecycle Controls:**
  - Accept request (`Accepted`)
  - Ask client for more details (posts question in conversation + sets status to `Awaiting Client Response`)
  - Assign or update delivery date
  - Update status across all 7 lifecycle states (`Pending`, `Under Review`, `Awaiting Client Response`, `Accepted`, `In Progress`, `Completed`, `Rejected`)
  - Mark as completed (`Completed`)
  - Reject request with mandatory reason (`Rejected`)
- **Client Directory:** View all registered clients with contact info and per-client request statistics.
- **Socket.IO Ready Architecture:** `server/src/services/notification.service.js` isolates message/status broadcast hooks so real-time Socket.IO events can be attached without refactoring controllers or models.

---

## Technology Stack

### Frontend (`client/`)
- React 18 with Vite
- Tailwind CSS
- React Router DOM v7
- Axios (with credentials / HTTP-only cookie support)
- React Context API (`AuthContext`)
- React Hook Form
- Lucide React
- React Hot Toast

### Backend (`server/`)
- Node.js & Express.js (ES Modules)
- MongoDB & Mongoose
- JWT (`jsonwebtoken`) + HTTP-only cookies (`cookie-parser`)
- Password hashing (`bcryptjs`)
- Input validation (`zod`)
- File uploads (`multer` with type/size validation; optional Cloudinary integration)
- Security middleware (`helmet`, `cors`)

---

## Project Structure

```text
Project_Write/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/          # Button, Input, Modal, Loader, StatusBadge
│   │   │   ├── layout/          # Navbar, Sidebar, ClientLayout, AdminLayout
│   │   │   └── requests/        # RequestCard, RequestTable, RequestForm, RequestTimeline, RequestConversation
│   │   ├── context/             # AuthContext
│   │   ├── hooks/               # useAuth
│   │   ├── pages/
│   │   │   ├── auth/            # Login, Register
│   │   │   ├── client/          # Dashboard, MyRequests, CreateRequest, RequestDetails
│   │   │   ├── admin/           # Dashboard, AllRequests, RequestDetails, Clients
│   │   │   └── NotFound.jsx
│   │   ├── routes/              # AppRoutes, ProtectedRoute, AdminRoute
│   │   ├── services/            # api.js, authService.js, requestService.js
│   │   ├── utils/               # constants.js, formatDate.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
└── server/
    ├── src/
    │   ├── config/              # db.js, cloudinary.js
    │   ├── controllers/         # auth, request, admin, message controllers
    │   ├── middleware/          # auth, admin, error, upload, validate middlewares
    │   ├── models/              # User, Request, Message Mongoose models
    │   ├── routes/              # auth, request, admin, message Express routes
    │   ├── services/            # auth, request, message, notification services
    │   ├── utils/               # ApiError, ApiResponse, asyncHandler, constants, generateRequestId, seedAdmin
    │   ├── validators/          # auth.validator.js, request.validator.js
    │   ├── app.js
    │   └── server.js
    ├── uploads/
    ├── .env.example
    └── package.json
```

---

## Prerequisites

- **Node.js** v18+ (tested with v22)
- **npm** v9+
- **MongoDB** (local `mongod` instance or MongoDB Atlas connection URI)

---

## Environment Configuration

### 1. Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and configure your values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/writeflow
JWT_SECRET=your_super_secret_random_string_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_NAME=Platform Admin
ADMIN_EMAIL=admin@writeflow.io
ADMIN_PASSWORD=ChangeThisStrongPassword123!
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

> **Note:** On server startup (or via `npm run seed` in `server/`), if `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set, the administrator account is seeded idempotently. Public registration (`/api/auth/register`) only creates `client` accounts. If Cloudinary credentials are omitted, file uploads are stored locally in `server/uploads/` and served at `/uploads/<filename>`.

### 2. Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Running Locally

### 1. Start MongoDB
Ensure MongoDB is running locally (e.g., `brew services start mongodb-community` on macOS or `mongod`).

### 2. Install & Start Backend
```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI, JWT_SECRET, and ADMIN credentials
npm install
npm run dev
```
The API server runs at `http://localhost:5000`.

### 3. Install & Start Frontend
Open a second terminal:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
The React application runs at `http://localhost:5173`.

### 4. Production Build (Frontend)
```bash
cd client
npm run build
```

---

## Database Models

- **User (`User.model.js`):** `name`, `email` (unique, indexed), `password` (bcrypt hashed, `select: false`), `phone`, `role` (`client` | `admin`), `isActive`, `createdAt`, `updatedAt`.
- **Request (`Request.model.js`):** `requestId` (unique, indexed), `client` (ref `User`), `title`, `category` (7 enum values), `description`, `wordCount`, `attachments[]`, `preferredDeliveryDate`, `assignedDeliveryDate`, `additionalInstructions`, `status` (7 enum values), `rejectionReason`, `statusHistory[]`, `createdAt`, `updatedAt`.
- **Message (`Message.model.js`):** `request` (ref `Request`), `sender` (ref `User`), `receiver` (ref `User`), `message`, `attachments[]`, `isRead`, `readAt`, `createdAt`, `updatedAt`.

---

## API Documentation

All endpoints return a standardized JSON envelope:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success message",
  "data": {}
}
```

### Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new client (`name`, `email`, `password`, `phone`) & set HTTP-only JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate client or admin (`email`, `password`) & set HTTP-only JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Authenticated | Return current user profile and `unreadMessagesCount` |

### Client Request Endpoints (`/api/requests`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/requests` | Client | Submit new writing request (`multipart/form-data`, up to 5 `attachments`) |
| `GET` | `/api/requests/my-requests` | Client | List client's requests with `status`, `category`, `search`, `sort`, `page`, `limit`, plus summary stats & latest admin messages |
| `GET` | `/api/requests/:requestId` | Client (owner) / Admin | Retrieve full details of a request by `requestId` (`REQ-...`) or Mongo `_id` |

### Admin Endpoints (`/api/admin`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Admin | Dashboard statistics (`totalRequests`, `pendingRequests`, `inProgressRequests`, `completedRequests`, `newRequests`, `totalClients`, `unreadMessagesCount`) & recent requests |
| `GET` | `/api/admin/requests` | Admin | Search, filter (`status`, `category`), sort (`sortBy`, `sortOrder`), and paginate all requests |
| `GET` | `/api/admin/requests/:requestId` | Admin | Full request details + client summary |
| `PATCH` | `/api/admin/requests/:requestId/status` | Admin | Update status (`Pending`, `Under Review`, `Awaiting Client Response`, `Accepted`, `In Progress`, `Completed`, `Rejected`) with optional `note` / `rejectionReason` |
| `PATCH` | `/api/admin/requests/:requestId/delivery-date` | Admin | Assign or update `assignedDeliveryDate` with optional `note` |
| `POST` | `/api/admin/requests/:requestId/reject` | Admin | Reject request with required `reason` |
| `GET` | `/api/admin/clients` | Admin | List registered clients with `search`, pagination, and aggregated request counts |

### Messaging Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/requests/:requestId/messages` | Request owner / Admin | Fetch chronological conversation history and `unreadCount` |
| `POST` | `/api/requests/:requestId/messages` | Request owner / Admin | Send text message and/or up to 5 `attachments` (`multipart/form-data` or JSON) |
| `PATCH` | `/api/messages/:messageId/read` | Message recipient | Mark a specific message as read |
| `PATCH` | `/api/requests/:requestId/messages/read-all` | Request owner / Admin | Mark all unread incoming messages in a thread as read |

---

## Security Highlights

- Passwords hashed using `bcryptjs` (12 salt rounds).
- JWTs stored in `HttpOnly`, `SameSite` cookies (never exposed in `localStorage` or frontend bundles).
- Strict role-based middleware (`requireAdmin`, `requireClient`) and per-request ownership verification so clients can never access or message on another client's request.
- Zod schema validation on all JSON and multipart request bodies.
- Multer extension + MIME-type allowlist and 10 MB per-file size limit.
- HTTP security headers via `helmet` and explicit origin allowlist via `cors`.
