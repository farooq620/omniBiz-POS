const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const compression = require("compression");

const { generalLimiter } = require("./middleware/rateLimiter");

const authRoutes = require("./routes/auth");
const categoryRoutes = require("./routes/category");
const productRoutes = require("./routes/product");
const customerRoutes = require("./routes/customer");
const saleRoutes = require("./routes/sale");
const tableRoutes = require("./routes/table");
const supplierRoutes = require("./routes/supplier");
const purchaseRoutes = require("./routes/purchase");
const expenseRoutes = require("./routes/expense");
const reportRoutes = require("./routes/report");
const staffRoutes = require("./routes/staff");
const superAdminRoutes = require("./routes/superAdmin");
const contactRoutes = require("./routes/contact");
const businessRoutes = require("./routes/business");

const app = express();
app.set("trust proxy", 1);

// ---- Security & Performance middleware ----
app.use(helmet());
app.use(compression());
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "5mb" }));   // request body size limit (DoS se bachav)
app.use(cookieParser());

// Logging — production mein "combined" format, dev mein "dev" format
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// General rate limit — poore /api par
app.use("/api", generalLimiter);

// ---- Routes ----
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/tables", tableRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/superadmin", superAdminRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/business", businessRoutes);

app.get("/", (req, res) => res.send("POS Backend API running ✅"));

// 404
app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: process.env.NODE_ENV === "production" ? "Something went wrong" : err.message,
  });
});

module.exports = app;