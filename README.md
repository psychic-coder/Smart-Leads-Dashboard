# 📊 Smart Leads Dashboard

A full-stack Lead Management CRM application built to demonstrate clean architecture, scalable code practices, and a professional user experience. 

Built with the **MERN** stack (MongoDB, Express, React, Node.js), fully typed with **TypeScript**, and styled with **Tailwind CSS**.

---

## 🚀 Features

This project successfully implements all mandatory core features, advanced requirements, and bonus features:

### Core Functionality
- **🔐 JWT Authentication:** Secure login/registration with encrypted passwords (bcrypt) and protected API routes.
- **👥 Role-Based Access Control (RBAC):**
  - **Admin:** Full access. Can view all system leads, delete leads, and export data.
  - **Sales User:** Scoped access. Can only view and edit leads they have personally created.
- **📝 Lead Management (CRUD):** Create, read, update, and delete leads. Includes specific strict schemas for Lead Status and Sources.

### Advanced Capabilities
- **🔍 Advanced Filtering & Search:** Filter leads by Status, Source, and sort by date. Filters work synchronously.
- **⚡ Debounced Search:** Search by name or email with a 400ms debounce to optimize database queries.
- **📄 Pagination:** Backend-driven pagination (10 records per page) with frontend controls.
- **📥 CSV Export:** Admins can export their currently filtered view of leads into a downloadable CSV file.

### UI / UX (Bonus Features)
- **🌙 Dark Mode:** Full system-preference aware dark mode toggle.
- **✨ Professional UI:** Built with custom Tailwind components, loading skeletons, empty states, toast notifications, and responsive mobile-first layouts.
- **🐳 Dockerized:** Fully containerized with a multi-stage Docker build process for simple deployment.

---

## 🛠 Tech Stack

**Frontend:**
- React.js 18 (Vite)
- TypeScript
- Tailwind CSS
- React Hook Form + Zod (Validation)
- TanStack React Query (State/Cache Management)
- Axios

**Backend:**
- Node.js & Express.js
- TypeScript
- MongoDB & Mongoose
- JSON Web Tokens (JWT)
- Zod (API Payload Validation)
- Helmet & CORS

---

## 📸 Screenshots & Walkthrough

*(Add your screenshots here before submission to showcase your UI)*

- `[Screenshot 1: Dashboard with charts and statistics]`
- `[Screenshot 2: Leads table showing active filters and debounced search]`
- `[Screenshot 3: Dark mode representation]`
- `[Screenshot 4: The 'Add Lead' modal with validation errors]`

---

## 🚦 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas cluster (or local MongoDB)
- Docker (optional, for containerized deployment)

### Environment Variables
Copy the example environment files and fill them in:

**`server/.env`**
```env
PORT=5001
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/smart-leads?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
```

**`client/.env`**
```env
VITE_API_URL=http://localhost:5001/api
```

### Installation (Local Development)

1. **Install Server Dependencies & Start:**
   ```bash
   cd server
   npm install
   npm run dev
   ```

2. **Install Client Dependencies & Start:**
   ```bash
   cd client
   npm install
   npm run dev
   ```

### 🧑‍💻 Demo Accounts

The project includes a seed script to instantly populate the database with users and 15 dummy leads to test filtering and RBAC. Run `npm run seed` in the `server` directory.

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Password123` | View all, Delete, Export CSV |
| **Sales** | `sales@example.com` | `Password123` | View own leads, Edit own leads |

---

## 🚢 Deployment & Docker

To run the entire stack locally using Docker:

```bash
docker-compose up -d --build
```
This will spin up a MongoDB instance, the Node.js API, and an Nginx container serving the built React frontend.

---

## 🏗 Architecture Decisions

- **Controller-Service Pattern:** Business logic is decoupled from HTTP transport layers to ensure testability and cleaner code.
- **Centralized Error Handling:** Custom `ApiError` class catches all async errors and routes them through a single middleware, ensuring uniform API responses.
- **Strict Typing:** Minimal to zero use of `any`. Shared interfaces (`types/shared.ts`) keep the frontend and backend in sync.
