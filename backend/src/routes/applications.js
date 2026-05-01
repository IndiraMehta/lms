import { Router } from "express";
import Application from "../models/Application.js";
import { authRequired, requireRole } from "../middleware/auth.js";
import { runBRE, calcInterest, calcRepayment } from "../utils/loanMath.js";

const router = Router();

// Borrower creates application
router.post("/", authRequired, requireRole("borrower"), async (req, res) => {
  try {
    const {
      fullName, pan, dateOfBirth, monthlySalary, employmentMode,
      salarySlipUrl, loanAmount, tenureDays,
    } = req.body;

    const bre = runBRE({ pan, dob: dateOfBirth, monthlySalary, employmentMode });
    if (!bre.ok) return res.status(400).json({ error: bre.reason });

    const rate = 12;
    const totalInterest = Number(calcInterest(loanAmount, rate, tenureDays).toFixed(2));
    const totalRepayment = Number(calcRepayment(loanAmount, rate, tenureDays).toFixed(2));

    const app = await Application.create({
      borrowerId: req.user._id,
      fullName, pan: String(pan).toUpperCase(), dateOfBirth, monthlySalary,
      employmentMode, salarySlipUrl: salarySlipUrl || null,
      loanAmount, tenureDays, interestRate: rate, totalInterest, totalRepayment,
    });
    res.json(app);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Borrower's own apps
router.get("/mine", authRequired, async (req, res) => {
  const apps = await Application.find({ borrowerId: req.user._id }).sort({ createdAt: -1 });
  res.json(apps);
});

// Staff list (filter by status)
router.get("/", authRequired, requireRole("sales", "sanction", "disbursement", "collection"), async (req, res) => {
  const q = {};
  if (req.query.status) q.status = req.query.status;
  const apps = await Application.find(q).sort({ createdAt: -1 }).limit(200);
  res.json(apps);
});

router.get("/:id", authRequired, async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ error: "Not found" });
  if (req.user.role === "borrower" && String(app.borrowerId) !== String(req.user._id))
    return res.status(403).json({ error: "Forbidden" });
  res.json(app);
});

// Sanction: approve
router.patch("/:id/approve", authRequired, requireRole("sanction"), async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ error: "Not found" });
  if (app.status !== "APPLIED") return res.status(400).json({ error: `Cannot approve ${app.status}` });
  app.status = "APPROVED"; app.approvedAt = new Date();
  await app.save();
  res.json(app);
});

// Sanction: reject
router.patch("/:id/reject", authRequired, requireRole("sanction"), async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ error: "Not found" });
  if (app.status !== "APPLIED") return res.status(400).json({ error: `Cannot reject ${app.status}` });
  app.status = "REJECTED"; app.rejectionReason = req.body.reason || "Not specified";
  await app.save();
  res.json(app);
});

// Disbursement
router.patch("/:id/disburse", authRequired, requireRole("disbursement"), async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ error: "Not found" });
  if (app.status !== "APPROVED") return res.status(400).json({ error: `Cannot disburse ${app.status}` });
  app.status = "DISBURSED"; app.disbursedAt = new Date();
  await app.save();
  res.json(app);
});

export default router;
