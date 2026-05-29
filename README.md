# Sales Record Management System (SRMS)

This repository contains a complete full stack Sales Record Management System built with React, Tailwind CSS, Axios, React Router DOM, Node.js, Express, MySQL, and express-session authentication.

## Structure

- `backend-project` - Node.js / Express backend
- `frontend-project` - React + Vite frontend

## Requirements

- Node.js 18+
- MySQL database server

## Setup

### 1. Backend

1. Copy `backend-project/.env.example` to `backend-project/.env`
2. Update your MySQL credentials in `backend-project/.env`
3. Run:
   ```bash
   cd backend-project
   npm install
   npm run dev
   ```
4. The backend will automatically create the `SRMS` database, tables, default admin account, and sample data.

### 2. Frontend

1. Run:
   ```bash
   cd frontend-project
   npm install
   npm start
   ```
2. Open `http://localhost:3000` in your browser.

## Default Admin Credentials

- Email: `secureadmin@gmail.com`
- Password: `admin@20066`

## API Routes

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/customers`
- `GET /api/customers`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id`
- `POST /api/products`
- `GET /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `POST /api/sales`
- `GET /api/sales`
- `PUT /api/sales/:id`
- `DELETE /api/sales/:id`
- `GET /api/reports/daily`
- `GET /api/reports/weekly`
- `GET /api/reports/monthly`
- `GET /api/reports/yearly`

## Notes

- The frontend uses Tailwind CSS for responsive modern UI.
- The backend uses `express-session` for authentication and stores sessions in memory.
- The database is created automatically if it does not exist.
- Sample customers, products, and sales are seeded automatically if no records exist.
