import express from "express";
import dotenv from "dotenv";
import billingRoutes from "./routes/billing.routes.js";
import connectDb from "./config/db.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use("/api/billing", billingRoutes);

const port = process.env.PORT || 8004;

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/", (req, res) => {
  res.json({
    message: "hello from billing",
  });
});

// ==========================================
// START BILLING SERVICE
// ==========================================

app.listen(port, async () => {
  console.log(`💳 Billing Service started at ${port}`);

  await connectDb();
});