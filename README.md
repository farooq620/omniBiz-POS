<div align="center">

# 🧾 OmniBiz: Multi-Business POS System

**A cloud-based, multi-tenant POS, billing, inventory and business-management platform. One codebase and one database serve many different businesses, from retail shops to restaurants and online stores.**

![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%20(Supabase)-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/ORM-Prisma%207-2D3748?logo=prisma&logoColor=white)
![Auth](https://img.shields.io/badge/Auth-JWT%20%2B%20Email%20OTP-orange)
![Status](https://img.shields.io/badge/Status-Backend%20%2B%20Frontend%20working-brightgreen)

</div>

---

## 📖 Overview

**OmniBiz** lets many businesses sign up on one platform. Each owner picks a **business category** (Restaurant / Cafe, Retail, Clothing, Grocery, Wholesale, E-commerce, Salon, Gym, Education, Repair Center, Custom, and more) and gets a dashboard with only the modules that matter to them.

Every business is fully isolated. All data is scoped by `businessId`, so one business can never see another's products, customers, sales or reports.

A shop owner can scan a barcode, bill a customer, deduct stock automatically, record purchases and expenses, see profit and loss, and print a clean PDF invoice. A restaurant can also manage tables and print a **Kitchen Order Token (KOT)** that shows items and quantities but no prices.

> Printed bills carry a customizable **"Powered by …"** line, so the system can be white-labelled for each deployment.

---

## 📸 Screenshots

> Add your screenshots in `docs/screenshots/` using the file names below.

| | |
|---|---|
| **Overview dashboard** <br> ![Overview](<img width="1366" height="640" alt="Screenshot 2026-12-12 185746" src="https://github.com/user-attachments/assets/d977d87d-078a-4723-b541-f37088db019e" />
) | **Billing (POS)** <br> ![Billing](<img width="1350" height="638" alt="Screenshot 2026-12-12 190240" src="https://github.com/user-attachments/assets/b8695730-4d58-4045-9d05-9476b89cd1c1" />
) |
| **Sales History** <br> ![Sales History](<img width="1349" height="641" alt="Screenshot 2026-12-12 190258" src="https://github.com/user-attachments/assets/09512a0e-1173-406e-907e-4cf44f9d6586" />
) | **Tables (Restaurant)** <br> ![Tables](<img width="1366" height="638" alt="Screenshot 2026-12-12 190327" src="https://github.com/user-attachments/assets/8edf1f9f-a575-4cf2-ade8-77e4d0a23664" />
) |
| **Products** <br> ![Products](<img width="1366" height="639" alt="Screenshot 2026-12-12 190400" src="https://github.com/user-attachments/assets/6c397829-c1c7-4f65-9547-6c40adff1968" />
) | **Categories** <br> ![Categories](
<img width="1366" height="640" alt="Screenshot 2026-12-12 190416" src="https://github.com/user-attachments/assets/c939d1a3-2cd1-47e4-a8a4-54e3d9b1da2a" />
) |
| **Customers** <br> ![Customers](<img width="1366" height="641" alt="Screenshot 2026-12-12 190431" src="https://github.com/user-attachments/assets/1bcc1c52-4da5-4359-97a6-83f9401a50ac" />
) | **Suppliers** <br> ![Suppliers](<img width="1366" height="639" alt="Screenshot 2026-12-12 190449" src="https://github.com/user-attachments/assets/38a0f3bd-21d5-4c6f-a09c-9edf509b0196" />
) |
| **Purchases** <br> ![Purchases](<img width="1366" height="645" alt="Screenshot 2026-12-12 190503" src="https://github.com/user-attachments/assets/ce0687b8-f8ea-42ad-8820-9c416abb1795" />
) | **Expenses** <br> ![Expenses](<img width="1366" height="646" alt="Screenshot 2026-12-12 190515" src="https://github.com/user-attachments/assets/b1148f9f-abc7-4a58-9e18-2f5d92fe02df" />
) |
| **Reports (P&L, Excel export)** <br> ![Reports](<img width="1366" height="637" alt="Screenshot 2026-12-12 190533" src="https://github.com/user-attachments/assets/0574d4c5-858e-4aae-8398-2c3228910cac" />
) | **Staff & Permissions** <br> ![Staff](<img width="1366" height="642" alt="Screenshot 2026-12-12 190547" src="https://github.com/user-attachments/assets/cc6f888b-a61f-42d9-af61-5b8cc666b9b4" />
) |
| **Settings** <br> ![Settings](<img width="1366" height="642" alt="Screenshot 2026-12-12 190547" src="https://github.com/user-attachments/assets/065c362f-187b-4397-9c28-56602a9146ae" />
) | **Customer bill / Kitchen token (PDF)** <br> ![Bill](<img width="304" height="528" alt="Screenshot 2026-12-12 202822" src="https://github.com/user-attachments/assets/31b1441a-36a4-4118-a5c0-2647b2452fc5" />
) |

---

## ✨ Features

### 🔐 Authentication & Multi-Tenancy
- Business and owner registration with **bcrypt**-hashed passwords
- **Email OTP verification**, so fake or mistyped emails cannot register
- **Admin approval workflow**: new accounts stay `PENDING` until approved (one-click email link or API)
- **JWT dual-token system**: short-lived access token (15 min) plus an `httpOnly` refresh cookie (7 days, XSS-safe)
- Forgot / reset password through OTP, and **change password** from Settings
- **Strict tenant isolation**: every record carries a `businessId`
- Business category chosen at signup; the dashboard header shows the business name and category

### 📊 Dashboard (Overview)
- Greeting with the business name and quick actions: **New sale**, **Add product**, **Customers**, **Add expense**
- Live cards for **Today's sales**, **Bills today**, **Net profit today** and **Low stock items**

### 🧮 Billing / POS
- Scan a barcode or type a SKU and press Enter to add the item to the cart (USB and Bluetooth scanners work like a keyboard)
- Manual **product-name search** as a fallback when no scanner is available
- Repeated scan of the same product increases its quantity; out-of-stock items are blocked
- **Customer select**: walk-in or an existing customer
- **Discount** and **tax** fields with a live subtotal and total
- **Amount paid** and **payment method** (Cash and others), with payment status `paid` / `partial`
- **Complete Sale** creates the invoice, deducts stock and generates the PDF bill

### 🧾 Sales History
- Full invoice list with invoice number, date and time, customer, total and status badge
- Filters by **date range** and **payment status**
- **View** shows the complete invoice; sales can be **cancelled**, which restores stock
- **`priceAtSale`** locks the price on every line item, so later price changes never alter old invoices

### 📦 Products, Categories & Inventory
- Business-scoped **Categories** (create, edit, delete)
- **Products** with cost price, selling price, stock quantity and category
- **Product variants** (size, color, etc.) with separate stock
- Product search and a **Low stock only** filter
- **Barcode generator**: a unique barcode is created automatically when none is supplied
- **Print All Barcodes** for label printing, plus a barcode lookup endpoint used by the billing screen
- Stock updates automatically on every sale, cancellation and purchase

### 🍽️ Restaurant Module
- **Tables** with name or number, seat capacity and live status (`free` / `occupied` / `reserved`)
- **Order types**: `retail`, `dine_in`, `takeaway`, `delivery`, `online`
- A sale can be linked to a table (`tableId`); the table becomes **occupied** on order and **free** when the bill is cleared
- **Kitchen Order Token (KOT)** PDF with the table number, showing item and quantity only (no prices)

### 🛒 E-commerce Module
- Public **online product catalog** endpoint
- **Order status tracking**: `pending → confirmed → shipped → delivered`
- Shipping and delivery address fields on sales
- Base structure for payment-gateway integration

### 👥 Customers & Suppliers
- **Customers**: create, search by name, edit, delete, and open a customer to see their **sales history**
- **Suppliers**: create, search by name, edit, delete

### 🚚 Purchases
- Record **purchase invoices** (`PUR-…` numbers) from suppliers, with date, supplier and total
- View the details of each purchase, which feeds stock and cost-of-goods reporting

### 💸 Expenses
- Add, edit and delete business expenses with title, category (for example Salary), date and amount
- A running **total expenses** card; expenses flow into the profit and loss report

### 📈 Reports
- **Sales Summary**: total revenue, total sales, items sold, with **Export to Excel**
- **Profit & Loss**: revenue, cost of goods, expenses and **net profit**
- **Inventory**: total products, stock value, low stock items, with **Export to Excel**
- **Profit & Loss breakdown** bar visualization

### 🧑‍💼 Staff & Permissions
- Owner can create **staff accounts** (name, email, role)
- **Granular permissions** per staff member (for example Manage products, Use billing / POS, and more) shown as chips
- **Deactivate / activate** or **remove** staff at any time

### ⚙️ Settings
- Business profile: business name (editable), business type (locked), **country** and **currency** (for example PKR)
- Account card showing name, email and role, with a **Change password** link

### 🖨️ PDF Printing
- **Customer bill**: clean fixed-column layout with invoice number, date, customer, items, subtotal, discount, net amount, payment status, barcode and a customizable footer
- **Kitchen token**: items and quantities only, with the token number and time

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (billing screen, dashboard, management screens) |
| Backend | Node.js, Express |
| Database | PostgreSQL (hosted on Supabase) |
| ORM | Prisma 7 with `@prisma/adapter-pg` |
| Auth | JWT (access + refresh cookie), bcryptjs, email OTP (SMTP) |
| PDF | PDFKit (customer bill and kitchen token) |
| Reports | Excel export for sales and inventory |

---

## 📁 Project Structure

```
pos-multi-business/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # All data models
│   ├── src/
│   │   ├── controllers/           # Business logic (auth, products, sales, purchases, expenses, reports, staff, …)
│   │   ├── middleware/            # JWT auth, permission checks, super-admin check
│   │   ├── routes/                # Express route definitions
│   │   ├── utils/                 # jwt, otp, email, pdf, barcode helpers
│   │   ├── app.js                 # Express app configuration
│   │   └── server.js              # Server entry point
│   ├── prisma.config.ts           # Prisma 7 config (datasource URL for migrations)
│   ├── .env.example               # Environment variable template
│   └── package.json
└── frontend/                      # React application
```

---

## 🗄️ Data Model (Core)

| Model | Purpose |
|---|---|
| `Business` | Tenant: name, category, country, currency, approval status |
| `User` | Owner or staff linked to a business (role, permissions, active flag, OTP and approval fields) |
| `Category` | Product categories (business-scoped) |
| `Product` / `ProductVariant` | Items with SKU, barcode, cost and selling price, stock, optional category-specific fields |
| `Customer` | Name, phone, email, address (business-scoped) |
| `Supplier` | Supplier contact details |
| `Purchase` / `PurchaseItem` | Supplier purchase invoices and their lines |
| `Expense` | Title, category, date, amount |
| `Sale` | `invoiceNo`, `subtotal`, `discount`, `tax`, `total`, `paidAmount`, `paymentStatus`, `paymentMethod`, `orderType`, `tableId`, shipping fields, order status |
| `SaleItem` | `quantity`, `priceAtSale`, `lineTotal` |
| `Table` | Restaurant tables with number, capacity and status |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- A PostgreSQL database (this project uses [Supabase](https://supabase.com))
- An SMTP account for OTP emails (for example a Gmail app password)

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/pos-multi-business.git
cd pos-multi-business/backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

```env
# Pooled connection (Supabase, port 6543) – used by the app at runtime
DATABASE_URL="postgresql://postgres.<project-ref>:<PASSWORD>@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

# Direct connection (port 5432) – used ONLY for migrations
DIRECT_URL="postgresql://postgres.<project-ref>:<PASSWORD>@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"

# Auth
JWT_ACCESS_SECRET=change_me
JWT_REFRESH_SECRET=change_me_too

# Email (OTP and admin approval mails)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Protects the admin approval endpoints
ADMIN_KEY=your_admin_key
```

> ⚠️ The variable names above are examples. Use exactly the names in `.env.example`. **Never commit your real `.env`.**

### 3. Create the database tables

```bash
npx prisma migrate dev --name init   # development
# npx prisma migrate deploy          # production
npx prisma generate
```

### 4. Run the backend

```bash
npm run dev          # or: node src/server.js
```

The API starts on **http://localhost:5000**.

### 5. Run the frontend

```bash
cd ../frontend
npm install
npm run dev
```

---

## 🔌 API Reference (Highlights)

All business routes require `Authorization: Bearer <accessToken>`.

### Auth: `/api/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Create business and owner, send OTP |
| POST | `/verify-otp` | Verify OTP, move the account to `PENDING` approval |
| POST | `/resend-otp` | Resend an expired OTP |
| GET | `/approve/:token` · `/reject/:token` | Admin one-click approve / reject from email |
| GET | `/pending` | List pending accounts (admin key) |
| POST | `/approve-user/:id` · `/reject-user/:id` | Manual approve / reject |
| POST | `/login` | Login (verified and approved accounts only) |
| POST | `/refresh` | New access token from the refresh cookie |
| POST | `/logout` | Clear the refresh cookie |
| POST | `/forgot-password` · `/reset-password` | OTP-based password reset |

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products/barcode/:barcode` | Fetch a product by scanned barcode |

### Customers

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/customers` | Create customer |
| GET | `/api/customers` | List (supports search) |
| GET | `/api/customers/:id` | Customer with sales history |
| PUT / DELETE | `/api/customers/:id` | Update / delete |

### Sales

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/sales` | Create a sale (stock deducted inside a transaction) |
| GET | `/api/sales` | List with filters (`customerId`, `paymentStatus`, date range) |
| GET | `/api/sales/:id` | Full invoice detail |
| DELETE | `/api/sales/:id` | Cancel sale and restore stock |
| GET | `/api/sales/:id/bill` | Download the customer PDF bill |
| GET | `/api/sales/:id/kitchen-token` | Download the kitchen token PDF (no prices) |

> Categories, products, suppliers, purchases, expenses, reports, staff, tables, the online catalog and e-commerce order-status endpoints are also available. See `backend/src/routes/` for the complete list.

---

## 🔒 Security

- Passwords hashed with **bcryptjs**; nothing is stored in plain text
- Short-lived access tokens plus an `httpOnly` refresh cookie
- Email OTP verification and admin approval before activation
- Tenant isolation on every query through `businessId`
- Per-staff **permissions** enforced on the server
- Atomic writes with Prisma `$transaction` (sale and stock update succeed or fail together)
- Stock validation: a sale is rejected when stock is insufficient

---

## 🧰 Troubleshooting

| Error | Cause | Fix |
|---|---|---|
| `P2021: The table public.X does not exist` | Migrations were never applied to this database | Run `npx prisma migrate dev --name init` (or `migrate deploy`) |
| `prepared statement "s1" already exists` | Running migrations through the Supabase pooler (port 6543) | Use the **direct** connection (port 5432) in `DIRECT_URL` and point `prisma.config.ts` at it |
| Prisma Client out of date | Schema changed | Run `npx prisma generate` |

---

## 🗺️ Roadmap

| Phase | Scope | Status |
|---|---|---|
| 1 | Authentication, multi-tenant setup, category selection | ✅ Complete |
| 2 | Products, categories, variants, inventory, barcode generator | ✅ Complete |
| 3 | POS billing, invoices, stock updates, `priceAtSale`, PDF prints | ✅ Complete |
| 4 | Restaurant (tables and KOT), e-commerce, category modules | ✅ Complete |
| 5 | Customers, suppliers, purchases, expenses, reports (Excel export) | ✅ Complete |
| 6 | Staff and permissions | ✅ Complete |
| 6 | Subscriptions, super-admin controls | ⏳ Planned |
| 7 | Printing polish, testing, security review, deployment | ⏳ Planned |
| 8 | PWA setup and offline sync | ⏳ Planned |

**Planned category modules:** Salon / Barber / Spa (appointments), Gym (memberships, attendance), Education (students, fees), Repair Center (job cards).

**Future add-ons:** WhatsApp bill sharing, Urdu / English toggle, dark / light mode, mobile apps, loyalty points, multi-warehouse support, payment-gateway and delivery integrations.

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## 📄 License

Distributed under the MIT License. See `LICENSE` for details. *(Add a `LICENSE` file, or change this section to match your choice.)*

## 👤 Author

**<Your Name>**
GitHub: [@your-username](https://github.com/your-username)

---

<div align="center">⭐ If you find this project useful, please give it a star!</div>
