# Loan Management System (MERN)

Full-stack Loan Management System built with **MongoDB, Express, React, Node.js**.

## Features
- JWT authentication + 6 roles (admin, sales, sanction, disbursement, collection, borrower)
- 4-step loan application wizard with salary-slip upload (Multer)
- Business Rule Engine (BRE): PAN regex, age 23–50, salary ≥ ₹25k, employment check
- Simple Interest formula: `SI = (P × R × T) / (365 × 100)`
- Role-based dashboards: Sales leads, Sanction approvals, Disbursement, Collection
- Auto-close loan when total payments ≥ total repayment
- Unique UTR validation on payments

## Tech Stack
- **Backend**: Node.js, Express, Mongoose, JWT, bcryptjs, Multer
- **Frontend**: React 18, Vite, React Router, Axios, TailwindCSS

## Setup

### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas)

### Backend
```bash
cd backend
npm install
cp .env.example .env   # then edit MONGO_URI and JWT_SECRET
npm run seed           # creates 6 demo users
npm run dev            # http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

## Demo Credentials (after running seed)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@lms.test | Admin@1234 |
| Sales | sales@lms.test | Sales@1234 |
| Sanction | sanction@lms.test | Sanction@1234 |
| Disbursement | disbursement@lms.test | Disburse@1234 |
| Collection | collection@lms.test | Collect@1234 |
| Borrower | borrower@lms.test | Borrow@1234 |

## Project Structure
```
backend/   Express + Mongoose API
frontend/  React + Vite + Tailwind SPA
```

## License
MIT
"# lms" 
