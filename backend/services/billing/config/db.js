import mongoose from "mongoose";

const connectDb = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("💳 Billing DB connected");
  } catch (error) {
    console.error("❌ Billing DB error:", error.message);
    process.exit(1);
  }
};

export default connectDb;