<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&height=240&color=0f4c3f&section=header&text=OmniBiz&fontSize=76&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Multi-Business%20POS%20%26%20Management%20Platform&descAlignY=60&descSize=20" alt="OmniBiz banner" width="100%">

<a href="https://github.com/farooq620/omniBiz-POS">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&duration=3000&pause=900&color=D97706&center=true&vCenter=true&width=760&height=44&lines=Scan.+Bill.+Print.+Repeat.;One+platform+%7C+Many+businesses;POS+%7C+Inventory+%7C+Purchases+%7C+Reports+%7C+Staff" alt="Typing animation">
</a>

<br>

![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20OTP-D97706?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

![Status](https://img.shields.io/badge/status-working-0f4c3f?style=flat-square)
![Multi-tenant](https://img.shields.io/badge/architecture-multi--tenant-D97706?style=flat-square)
![PDF](https://img.shields.io/badge/bills-PDF%20%2B%20KOT-0f4c3f?style=flat-square)
![Reports](https://img.shields.io/badge/reports-Excel%20export-D97706?style=flat-square)

**One codebase. One database. Many businesses. Zero data mix-ups.**

[📸 Screenshots](#screenshots) · [✨ Features](#features) · [🧱 Architecture](#architecture) · [🚀 Quick Start](#quick-start) · [🔌 API](#api) · [🗺️ Roadmap](#roadmap)

</div>

<br>

<a id="hero"></a>

<div align="center">
  <img src="https://github.com/user-attachments/assets/d977d87d-078a-4723-b541-f37088db019e" alt="OmniBiz dashboard" width="94%">
  <br>
  <sub><i>The OmniBiz dashboard: today's sales, bills, net profit and low-stock alerts at a glance.</i></sub>
</div>

---

## 👋 What is OmniBiz?

**OmniBiz** is a cloud-based **multi-tenant POS, billing and business-management platform**. A business signs up, picks its **category** (Restaurant / Cafe, Retail, Grocery, Clothing, Wholesale, E-commerce, and more) and instantly gets a dashboard with only the modules it needs.

A shop owner scans a barcode, bills the customer, and stock updates by itself. A restaurant also gets **tables** and a **Kitchen Order Token** that shows items and quantities but no prices. Every business sees only its own data, always.

> [!TIP]
> Every printed bill carries a customizable **"Powered by …"** line, so you can white-label OmniBiz for each client.

<br>

<table>
<tr>
<td width="33%" valign="top" align="center">

### 🏢 Many businesses
One platform serves many shops. All data is scoped by `businessId`, so nothing ever leaks across tenants.

</td>
<td width="33%" valign="top" align="center">

### ⚡ Fast checkout
Scan, add, pay, print. Stock is deducted automatically and old invoices never change when prices do.

</td>
<td width="33%" valign="top" align="center">

### 📊 Clear numbers
Sales, purchases, expenses and profit and loss in one place, with one-click **Excel export**.

</td>
</tr>
</table>

---

<a id="screenshots"></a>

## 📸 Screenshots

### 🖥️ Daily operations

<table>
<tr>
<td width="50%" valign="top">
<h4>🧾 Billing (POS)</h4>
<sub>Scan a barcode or search by name, add discount and tax, take payment, complete the sale.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/b8695730-4d58-4045-9d05-9476b89cd1c1" alt="Billing screen" width="100%">
</td>
<td width="50%" valign="top">
<h4>🧮 Sales History</h4>
<sub>Every invoice with date, customer, total and a paid / partial badge. Filter by date and status.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/09512a0e-1173-406e-907e-4cf44f9d6586" alt="Sales history" width="100%">
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h4>🍽️ Tables (Restaurant)</h4>
<sub>Live table cards with seats and status: free, occupied or reserved.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/8edf1f9f-a575-4cf2-ade8-77e4d0a23664" alt="Tables" width="100%">
</td>
<td width="50%" valign="top">
<h4>👥 Customers</h4>
<sub>Search, edit and open any customer to see their full purchase history.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/1bcc1c52-4da5-4359-97a6-83f9401a50ac" alt="Customers" width="100%">
</td>
</tr>
</table>

### 📦 Stock and suppliers

<table>
<tr>
<td width="50%" valign="top">
<h4>📦 Products</h4>
<sub>Cost, price, stock and an auto-generated barcode per product. Low-stock filter and Print All Barcodes.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/6c397829-c1c7-4f65-9547-6c40adff1968" alt="Products" width="100%">
</td>
<td width="50%" valign="top">
<h4>🗂️ Categories</h4>
<sub>Keep the catalog organized, one business at a time.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/c939d1a3-2cd1-47e4-a8a4-54e3d9b1da2a" alt="Categories" width="100%">
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h4>🚚 Suppliers</h4>
<sub>Your suppliers in one searchable list.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/38a0f3bd-21d5-4c6f-a09c-9edf509b0196" alt="Suppliers" width="100%">
</td>
<td width="50%" valign="top">
<h4>🛍️ Purchases</h4>
<sub>Purchase invoices (<code>PUR-…</code>) that feed stock and cost-of-goods reporting.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/ce0687b8-f8ea-42ad-8820-9c416abb1795" alt="Purchases" width="100%">
</td>
</tr>
</table>

### 📈 Money and control

<table>
<tr>
<td width="50%" valign="top">
<h4>💸 Expenses</h4>
<sub>Track every expense by title, category and date, with a running total.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/b1148f9f-abc7-4a58-9e18-2f5d92fe02df" alt="Expenses" width="100%">
</td>
<td width="50%" valign="top">
<h4>📊 Reports</h4>
<sub>Sales summary, profit and loss, inventory value and a visual breakdown. Export to Excel.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/0574d4c5-858e-4aae-8398-2c3228910cac" alt="Reports" width="100%">
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h4>🧑‍💼 Staff and permissions</h4>
<sub>Add staff, give each person only the access they need, deactivate or remove anytime.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/cc6f888b-a61f-42d9-af61-5b8cc666b9b4" alt="Staff" width="100%">
</td>
<td width="50%" valign="top">
<h4>⚙️ Settings</h4>
<sub>Business profile, country and currency, account details and password change.</sub>
<br><br>
<img src="https://github.com/user-attachments/assets/065c362f-187b-4397-9c28-56602a9146ae" alt="Settings" width="100%">
</td>
</tr>
</table>

### 🖨️ Printing

<table>
<tr>
<td width="34%" valign="top" align="center">
<img src="https://github.com/user-attachments/assets/31b1441a-36a4-4118-a5c0-2647b2452fc5" alt="Customer bill PDF" width="100%">
<br>
<sub><i>Customer bill (PDF)</i></sub>
</td>
<td width="66%" valign="top">

#### Two PDFs, one click

**🧾 Customer bill**
Clean fixed-column layout with invoice number, date, customer, items, subtotal, discount, net amount, payment status, a scannable barcode and your own footer line.

**👨‍🍳 Kitchen token (KOT)**
Items and quantities only, with token number, time and table number. **No prices**, so the kitchen sees just what to cook.

</td>
</tr>
</table>

---

<a id="features"></a>

## ✨ Features

| | Area | What you get |
|---|---|---|
| 🔐 | **Auth and tenancy** | Business and owner signup · bcrypt hashing · **email OTP** · **admin approval** (one-click email link or API) · JWT access token (15 min) + `httpOnly` refresh cookie (7 days) · forgot and change password · strict `businessId` isolation |
| 📊 | **Dashboard** | Quick actions (New sale, Add product, Customers, Add expense) · Today's sales · Bills today · Net profit today · Low stock items |
| 🧮 | **Billing / POS** | Barcode or SKU scan with Enter · product-name search fallback · repeat scans merge into quantity · out-of-stock items blocked · walk-in or existing customer · discount and tax · amount paid and payment method · `paid` / `partial` status |
| 🧾 | **Sales history** | Filter by date and payment status · view full invoice · **cancel a sale and restore stock** · **`priceAtSale`** locks each line price so old invoices never change |
| 📦 | **Products and stock** | Categories · cost, price and stock · **variants** (size, color) · low-stock filter · **auto-generated barcodes** · Print All Barcodes · barcode lookup API · stock updates on sales, cancellations and purchases |
| 🍽️ | **Restaurant** | Tables with live status · order types `retail` `dine_in` `takeaway` `delivery` `online` · sale linked to table (`occupied` on order, `free` when billed) · **KOT** PDF |
| 🛒 | **E-commerce** | Public online catalog endpoint · order status `pending → confirmed → shipped → delivered` · shipping fields · payment-gateway base |
| 👥 | **Customers and suppliers** | Create, search, edit, delete · customer sales history |
| 🚚 | **Purchases** | Supplier purchase invoices with date, supplier and total · feeds stock and cost of goods |
| 💸 | **Expenses** | Title, category, date and amount · running total · flows into profit and loss |
| 📈 | **Reports** | Sales summary · **profit and loss** · inventory value · breakdown chart · **Excel export** |
| 🧑‍💼 | **Staff** | Staff accounts · granular permissions (for example Manage products, Use billing / POS) · activate, deactivate or remove |
| ⚙️ | **Settings** | Business name · locked business type · country and currency (for example PKR) · change password |
| 🖨️ | **PDF printing** | Customer bill and kitchen token, with a customizable "Powered by" line |

### 🏪 Built for many business types

| Available now | Planned modules |
|---|---|
| 🍽️ Restaurant / Cafe · 🛒 Retail · 🥦 Grocery · 👕 Clothing · 📦 Wholesale · 🌐 E-commerce · ✏️ Custom | 💈 Salon / Barber / Spa · 🏋️ Gym · 🎓 Education · 🔧 Repair Center |

---

<a id="architecture"></a>

## 🧱 Architecture

```mermaid
flowchart LR
    A["👤 Owner / Staff<br/>React app"] -->|"JWT"| B["⚙️ Express API"]
    B --> C["🧠 Prisma 7"]
    C --> D[("🐘 PostgreSQL<br/>Supabase")]
    B --> E["📄 PDFKit<br/>Bills and KOT"]
    B --> F["✉️ SMTP<br/>OTP and approvals"]
```

### How a sale stays safe

```mermaid
sequenceDiagram
    participant C as Cashier
    participant UI as React billing
    participant API as Express API
    participant DB as PostgreSQL
    C->>UI: Scan barcode
    UI->>API: Barcode lookup
    API->>DB: Find product, scoped by businessId
    DB-->>UI: Product
    C->>UI: Complete sale
    UI->>API: Create sale
    API->>DB: One transaction - sale, items with priceAtSale, stock deducted
    DB-->>API: Committed, or nothing saved on any error
    API-->>UI: Invoice and PDF bill
```

---

## 🛠️ Tech Stack

<div align="center">

<img src="https://skillicons.dev/icons?i=react,nodejs,express,postgres,prisma,supabase,js,git,github" alt="Tech stack icons">

</div>

| Layer | Technology |
|---|---|
| Frontend | React |
| Backend | Node.js, Express |
| Database | PostgreSQL (hosted on Supabase) |
| ORM | Prisma 7 with `@prisma/adapter-pg` |
| Auth | JWT (access + refresh cookie), bcryptjs, email OTP via SMTP |
| PDF | PDFKit |
| Reports | Excel export (sales and inventory) |

---

<a id="quick-start"></a>

## 🚀 Quick Start

**Prerequisites:** Node.js 18+ · a PostgreSQL database (this project uses [Supabase](https://supabase.com)) · an SMTP account for OTP emails (for example a Gmail app password)

**1️⃣ Clone and install**

```bash
git clone https://github.com/farooq620/omniBiz-POS.git
cd omniBiz-POS/backend
npm install
```

**2️⃣ Configure the environment**

```bash
cp .env.example .env
```

<details>
<summary>📄 Example <code>.env</code> (click to open)</summary>

```env
# Pooled connection (Supabase, port 6543) - used by the app at runtime
DATABASE_URL="postgresql://postgres.<project-ref>:<PASSWORD>@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

# Direct connection (port 5432) - used ONLY for migrations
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

</details>

> [!WARNING]
> The variable names above are examples. Use exactly the names in `.env.example`, and **never commit your real `.env`**.

**3️⃣ Create the database tables**

```bash
npx prisma migrate dev --name init     # development
# npx prisma migrate deploy            # production
npx prisma generate
```

**4️⃣ Start the backend** (runs on `http://localhost:5000`)

```bash
npm run dev        # or: node src/server.js
```

**5️⃣ Start the frontend**

```bash
cd ../frontend
npm install
npm run dev
```

---

## 📁 Project Structure

```
omniBiz-POS/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        # all data models
│   ├── src/
│   │   ├── controllers/         # business logic
│   │   ├── middleware/          # JWT auth, permissions, super-admin check
│   │   ├── routes/              # Express routes
│   │   ├── utils/               # jwt, otp, email, pdf, barcode helpers
│   │   ├── app.js               # Express app config
│   │   └── server.js            # entry point
│   ├── prisma.config.ts         # Prisma 7 config (migration datasource)
│   ├── .env.example
│   └── package.json
└── frontend/                    # React application
```

<details>
<summary>🗄️ <b>Data model</b> (click to open)</summary>

<br>

| Model | Purpose |
|---|---|
| `Business` | Tenant: name, category, country, currency, approval status |
| `User` | Owner or staff of a business (role, permissions, active flag, OTP and approval fields) |
| `Category` | Product categories (business-scoped) |
| `Product` / `ProductVariant` | SKU, barcode, cost and selling price, stock, optional category-specific fields |
| `Customer` | Name, phone, email, address |
| `Supplier` | Supplier contact details |
| `Purchase` / `PurchaseItem` | Supplier purchase invoices and their lines |
| `Expense` | Title, category, date, amount |
| `Sale` | `invoiceNo`, `subtotal`, `discount`, `tax`, `total`, `paidAmount`, `paymentStatus`, `paymentMethod`, `orderType`, `tableId`, shipping fields, order status |
| `SaleItem` | `quantity`, `priceAtSale`, `lineTotal` |
| `Table` | Restaurant table: number, capacity, status |

</details>

---

<a id="api"></a>

## 🔌 API

All business routes need `Authorization: Bearer <accessToken>`.

<details>
<summary>🔐 <b>Auth</b> · <code>/api/auth</code></summary>

<br>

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

</details>

<details>
<summary>📦 <b>Products</b></summary>

<br>

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products/barcode/:barcode` | Fetch a product by scanned barcode |

</details>

<details>
<summary>👥 <b>Customers</b></summary>

<br>

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/customers` | Create customer |
| GET | `/api/customers` | List (supports search) |
| GET | `/api/customers/:id` | Customer with sales history |
| PUT / DELETE | `/api/customers/:id` | Update / delete |

</details>

<details>
<summary>🧾 <b>Sales</b></summary>

<br>

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/sales` | Create a sale (stock deducted inside a transaction) |
| GET | `/api/sales` | List with filters (`customerId`, `paymentStatus`, date range) |
| GET | `/api/sales/:id` | Full invoice detail |
| DELETE | `/api/sales/:id` | Cancel sale and restore stock |
| GET | `/api/sales/:id/bill` | Download the customer PDF bill |
| GET | `/api/sales/:id/kitchen-token` | Download the kitchen token PDF (no prices) |

</details>

> Categories, suppliers, purchases, expenses, reports, staff, tables, the online catalog and e-commerce order-status endpoints are also available. See `backend/src/routes/` for the full list.

---

## 🔒 Security

| | |
|---|---|
| 🔑 | Passwords hashed with **bcryptjs**, never stored in plain text |
| 🎟️ | Short-lived access tokens plus an `httpOnly` refresh cookie (XSS-safe) |
| ✉️ | Email OTP verification and admin approval before an account goes live |
| 🧱 | Tenant isolation on every query through `businessId` |
| 🛂 | Per-staff **permissions** enforced on the server |
| ⚛️ | Prisma `$transaction`: sale and stock update succeed or fail together |
| 🚫 | Stock validation: a sale is rejected when stock is insufficient |

---

## 🧰 Troubleshooting

<details>
<summary>Common errors and fixes (click to open)</summary>

<br>

| Error | Cause | Fix |
|---|---|---|
| `P2021: The table public.X does not exist` | Migrations were never applied to this database | Run `npx prisma migrate dev --name init` (or `migrate deploy`) |
| `prepared statement "s1" already exists` | Running migrations through the Supabase pooler (port 6543) | Use the **direct** connection (port 5432) in `DIRECT_URL` and point `prisma.config.ts` at it |
| Prisma Client out of date | Schema changed | Run `npx prisma generate` |

</details>

---

<a id="roadmap"></a>

## 🗺️ Roadmap

| Phase | Scope | Status |
|:---:|---|:---:|
| 1 | Authentication, multi-tenant setup, category selection | ✅ Done |
| 2 | Products, categories, variants, inventory, barcode generator | ✅ Done |
| 3 | POS billing, invoices, stock updates, `priceAtSale`, PDF prints | ✅ Done |
| 4 | Restaurant (tables and KOT), e-commerce, category modules | ✅ Done |
| 5 | Customers, suppliers, purchases, expenses, reports with Excel export | ✅ Done |
| 6a | Staff and permissions | ✅ Done |
| 6b | Subscriptions and super-admin controls | 🔜 Planned |
| 7 | Printing polish, testing, security review, deployment | 🔜 Planned |
| 8 | PWA setup and offline sync | 🔜 Planned |

**💡 Coming later:** WhatsApp bill sharing · Urdu / English toggle · dark / light mode · mobile apps · loyalty points · multi-warehouse · payment-gateway and delivery integrations

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## 📄 License

Distributed under the MIT License. See `LICENSE` for details. *(Add a `LICENSE` file, or change this section to match your choice.)*

## 👤 Author

Built by **[@farooq620](https://github.com/farooq620)**

<div align="center">

⭐ **If OmniBiz helps you, give it a star. It means a lot!** ⭐

<img src="https://capsule-render.vercel.app/api?type=waving&height=120&color=0f4c3f&section=footer" alt="footer wave" width="100%">

</div>
