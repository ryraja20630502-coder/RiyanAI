import express from "express";

import {
  createOrder,
  verifyPayment,
} from "../controllers/billing.controller.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    message: "Billing routes working",
  });
});

router.post("/create-order", createOrder);

router.post("/verify-payment", verifyPayment);

export default router;