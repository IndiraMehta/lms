import mongoose from "mongoose";

export const STATUSES = ["APPLIED", "APPROVED", "REJECTED", "DISBURSED", "CLOSED"];

const applicationSchema = new mongoose.Schema(
  {
    borrowerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fullName: { type: String, required: true },
    pan: { type: String, required: true, uppercase: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    monthlySalary: { type: Number, required: true, min: 0 },
    employmentMode: {
      type: String,
      enum: ["SALARIED", "SELF_EMPLOYED", "UNEMPLOYED"],
      required: true,
    },
    salarySlipUrl: { type: String, default: null },
    loanAmount: { type: Number, required: true, min: 1 },
    tenureDays: { type: Number, required: true, min: 1 },
    interestRate: { type: Number, required: true, default: 12 },
    totalInterest: { type: Number, required: true },
    totalRepayment: { type: Number, required: true },
    status: { type: String, enum: STATUSES, default: "APPLIED", index: true },
    rejectionReason: { type: String, default: null },
    approvedAt: Date,
    disbursedAt: Date,
    closedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Application", applicationSchema);
