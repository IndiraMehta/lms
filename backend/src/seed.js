import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";

const SEED = [
  { email: "admin@lms.test", password: "Admin@1234", role: "admin", fullName: "Admin User" },
  { email: "sales@lms.test", password: "Sales@1234", role: "sales", fullName: "Sales Exec" },
  { email: "sanction@lms.test", password: "Sanction@1234", role: "sanction", fullName: "Sanction Exec" },
  { email: "disbursement@lms.test", password: "Disburse@1234", role: "disbursement", fullName: "Disbursement Exec" },
  { email: "collection@lms.test", password: "Collect@1234", role: "collection", fullName: "Collection Exec" },
  { email: "borrower@lms.test", password: "Borrow@1234", role: "borrower", fullName: "Demo Borrower" },
];

(async () => {
  await connectDB(process.env.MONGO_URI);
  for (const u of SEED) {
    const passwordHash = await bcrypt.hash(u.password, 10);
    await User.findOneAndUpdate(
      { email: u.email },
      { email: u.email, passwordHash, role: u.role, fullName: u.fullName },
      { upsert: true, new: true }
    );
    console.log(`✓ ${u.email} (${u.role})`);
  }
  console.log("\nSeed complete. Login with the credentials above.");
  process.exit(0);
})();
