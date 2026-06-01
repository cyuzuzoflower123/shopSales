# SmartShop Sales Management System

React JS + Node JS + MySQL full-stack application.

## Setup Instructions

### 1. Database
Run the SQL in `backend/schema.sql` in your MySQL client:
```sql
-- Creates smartshop_db with all required tables
```

### 2. Backend
```bash
cd backend
npm install
npm start
# Server runs on http://localhost:3000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:5173
```

## Features
- **Auth**: Register / Login / Logout with sessions
- **Products**: Add, edit, delete, view all products
- **Customers**: Register, update, delete, search customers
- **Sales**: Record sales with auto-calculated total price; stock is reduced automatically
- **Reports**:
  - Daily Sales Report (filter by date)
  - Monthly Sales Report (filter by date range)
  - Product Stock Report (available vs sold stock)
