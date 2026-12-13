import express from "express";
import { bugTimeMachine } from "@bug-time-machine/express-sdk";

const app = express();
const PORT = 4000;

app.use(express.json());

app.use(
  bugTimeMachine({
    service: "demo-payment-api",
    environment: "development",
    ingestionUrl: "http://localhost:4001",


    onError: (event) => {
      console.log("\n========== BUG TIME MACHINE ==========");
      console.log(JSON.stringify(event, null, 2));
      console.log("======================================\n");
    },
  })
);

app.get("/health", (_req, res) => {
  res.json({
    status: "healthy",
    service: "demo-payment-api",
  });
});

app.post("/api/payment", (req, res) => {
  const { amount, currency, cardToken } = req.body;

  console.error("Payment processing failed!");

  return res.status(500).json({
    success: false,
    error: "PAYMENT_PROCESSING_FAILED",
    message: "The payment gateway is temporarily unavailable.",
    details: {
      amount,
      currency,
      cardToken: cardToken ? "[REDACTED]" : undefined,
    },
  });
});

app.listen(PORT, () => {
  console.log(`Demo API running at http://localhost:${PORT}`);
});
