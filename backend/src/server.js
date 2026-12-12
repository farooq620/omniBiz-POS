require("dotenv").config();
const app = require("./app");
const prisma = require("./prisma");
const cron = require("node-cron");

// ---- Startup: zaroori env variables check karo ----
const requiredEnvVars = ["DATABASE_URL", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"];
const missing = requiredEnvVars.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`❌ Missing required environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

// ---- Cron: expired subscriptions auto-suspend ----
cron.schedule("0 0 * * *", async () => {
  try {
    const expired = await prisma.business.updateMany({
      where: { subscriptionExpiry: { lt: new Date() }, status: "active" },
      data: { status: "suspended" },
    });
    console.log(`Cron: ${expired.count} expired businesses suspended`);
  } catch (error) {
    console.error("Cron job error:", error);
  }
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
});

// ---- Graceful shutdown (deployment ke waqt zaroori — server ko sahi tareeqe se band karta hai) ----
async function gracefulShutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    console.log("Server closed, DB disconnected.");
    process.exit(0);
  });

  // Agar 10 second mein close na ho to force exit
  setTimeout(() => process.exit(1), 10000);
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Unhandled errors ko catch karo (server crash hone se bachao)
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
});
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});