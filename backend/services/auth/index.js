import express from "express";
import dotenv from "dotenv";
import router from "./config/routes/auth.route.js";
import connectDb from "./config/db.js";

dotenv.config();

const port = process.env.PORT || 8001;
const app = express();

app.use(express.json());

app.use("/", router);

app.get("/", (req, res) => {
  res.json({ message: "hello from auth" });
});

const startServer = async () => {
  try {
    await connectDb();

    app.listen(port, () => {
      console.log(`Auth started at ${port}`);
    });
  } catch (error) {
    console.error("Failed to start Auth service:", error);
    process.exit(1);
  }
};

startServer();
