# Pocket Money – Student Expense Tracker API

**Pocket Money** is a student-focused RESTful API designed to help students manage their personal finances by recording income and expenses, categorizing spending, filtering transaction history, and generating monthly financial summaries.

Built as a Backend Development Capstone Project for **TechCrush**.

---


## Live Links

- **Live API Base URL:** https://pocket-money-api-t7r2.onrender.com/
- **Interactive Swagger Documentation:** https://pocket-money-api-t7r2.onrender.com/api-docs/

---

## Features

- **User Authentication:** Secure registration and login with `bcryptjs` password hashing and JSON Web Token (JWT) authentication.
- **UUID Primary Keys:** Non-sequential, cryptographically random UUIDs (`gen_random_uuid()`) for both users and transactions.
- **Transaction Management (CRUD):** Create, view, update, and delete income and expense records.
- **Expense Categorization:** Organize finances into categories (e.g., `allowance`, `food`, `transportation`, `data`, `school`).
- **Transaction Filtering:** Filter records by `category`, specific `date`, or date range (`startDate` and `endDate`).
- **Monthly Financial Summary:** Calculate total income, total expenses, and remaining balance for any given month (`YYYY-MM`).
- **Input Validation & Data Privacy:** Request validation via `express-validator` and strict user-level data isolation.
- **Interactive API Docs:** Built-in Swagger UI documentation available at `/api-docs`.

---

## Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js
- **Database:** PostgreSQL (Hosted on Neon)
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) & `bcryptjs`
- **Validation:** `express-validator`
- **Documentation:** Swagger UI (`swagger-jsdoc` & `swagger-ui-express`)
- **Deployment:** Render

---

## Project Structure

```text
POCKET-MONEY-API/
├── sql/
│   └── schema.sql                   # PostgreSQL UUID table definitions and indexes
├── src/
│   ├── config/
│   │   ├── db.js                    # PostgreSQL connection pool
│   │   └── swagger.js               # Swagger OpenAPI 3.0 configuration
│   ├── controllers/
│   │   ├── authController.js        # Registration & login handlers
│   │   └── transactionController.js # Transaction CRUD & monthly summary handlers
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT verification middleware
│   │   └── validateMiddleware.js    # express-validator rules
│   └── routes/
│       ├── authRoutes.js            # /auth routes with Swagger annotations
│       └── transactionRoutes.js     # /transactions routes with Swagger annotations
├── .env.example                     # Environment variable template
├── .gitignore
├── package.json
├── README.md
└── server.js                        # Application entry point
```

---

## Getting Started Locally

### 1. Clone the Repository
```bash
git clone https://github.com/Marvel1708/POCKET-MONEY-API.git 

```

### 2. Install Dependencies
```bash
npm install
```

### 5. Run the Server
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```
Once running, open `http://localhost:5000/api-docs` in your browser to explore and test the API via Swagger UI.

---

## API Endpoints

> **Note:** All `/transactions` endpoints require an `Authorization: Bearer <token>` header.

### Authentication

| Method | Endpoint | Description | Request Body |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register a new student account | `{ "name", "email", "password" }` |
| `POST` | `/auth/login` | Authenticate user & get JWT | `{ "email", "password" }` |

### Transactions

| Method | Endpoint | Description | Query Params / Body |
| :--- | :--- | :--- | :--- |
| `POST` | `/transactions` | Create a new transaction | `{ "type", "category", "amount", "description", "transaction_date" }` |
| `GET` | `/transactions` | Retrieve user's transactions | Optional: `?category=food&date=2026-12-11` |
| `GET` | `/transactions/summary` | Get monthly financial summary | Required: `?month=2026-12` |
| `PUT` | `/transactions/:id` | Update an existing transaction | `{ "type", "category", "amount", "description", "transaction_date" }` |
| `DELETE` | `/transactions/:id` | Delete a transaction | URL Param: `:id` (UUID) |

---

## Sample Monthly Summary Response

`GET /transactions/summary?month=2026-12`

```json
{
  "status": "success",
  "data": {
    "month": "2026-12",
    "total_income": 50000,
    "total_expenses": 8500,
    "balance": 41500
  }
}
```

---

## Author

**Ahonle Marvellous Oyochuyia**  
Backend Development Track – TechCrush Capstone Project
