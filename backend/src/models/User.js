import mongoose from "mongoose";

export const ROLES = ["admin", "sales", "sanction", "disbursement", "collection", "borrower"];

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    fullName: { type: String, default: "" },
    role: { type: String, enum: ROLES, default: "borrower", required: true },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
