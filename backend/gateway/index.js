import express from "express";
import dotenv from "dotenv";
import { proxyWithHeader } from "./utils/proxyWithHeader.js";
import { agentProxy } from "./utils/agentProxy.js";
import morgan from "morgan";
import proxy from "express-http-proxy";
import { getCurrentUser } from "./controllers/user.controller.js";
import protect from "./middleware/auth.middleware.js";
import cookieParser from "cookie-parser";
import { billingProxy } from "./utils/billingProxy.js";
import cors from "cors";

dotenv.config();

const port = process.env.PORT || 8000;

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(morgan("dev"));

app.use(cookieParser());


// ===============================
// AUTH SERVICE
// ===============================

app.use(
  "/api/auth",
  proxy(process.env.AUTH_SERVICE || "http://localhost:8001")
);


// ===============================
// AGENT SERVICE
// ===============================

app.use(
  "/api/agent",
  protect,
  agentProxy(process.env.AGENT_SERVICE || "http://localhost:8003")
);


// ===============================
// CHAT SERVICE
// ===============================

app.use(
  "/api/chat",
  protect,
  proxyWithHeader(process.env.CHAT_SERVICE || "http://localhost:8002")
);

// ===============================
// BILLING SERVICE
// ===============================

app.use(
  "/api/billing",
  protect,
  billingProxy(process.env.BILLING_SERVICE || "http://localhost:8004")
);
// ===============================
// CURRENT USER
// ===============================

app.get(
  "/api/me",
  protect,
  getCurrentUser
);


// ===============================
// HEALTH CHECK
// ===============================

app.get("/", (req, res) => {
  res.json({
    message: "hello from gateway",
  });
});


app.listen(port, () => {
  console.log(`gateway started at ${port}`);
  console.log(process.env.AUTH_SERVICE);
});