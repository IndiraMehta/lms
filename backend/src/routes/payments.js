import { Router } from "express";
import Application from "../models/Application.js";
import Payment from "../models/Payment.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = Router();

// Collection records a payment
router.post("/applications/:id/payments", authRequired, requireRole("collection"), async (req, res) => {
  try {
    const { amount, utr } = req.body;
    if (!amount || !utr) return res.status(400).json({ error: "amount & utr required" });
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ error: "Application not found" });
    if (app.status !== "DISBURSED") return res.status(400).json({ error: `Cannot pay on ${app.status}` });

    const payment = await Payment.create({
      applicationId: app._id, amount: Number(amount), utr: String(utr).trim(), recordedBy: req.user._id,
    });

    // Auto-close if total payments >= total repayment
    const agg = await Payment.aggregate([
      { $match: { applicationId: app._id } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalPaid = agg[0]?.total || 0;
    if (totalPaid >= app.totalRepayment) {
      app.status = "CLOSED"; app.closedAt = new Date();
      await app.save();
    }
    res.json({ payment, totalPaid, application: app });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ error: "UTR already used" });
    res.status(500).json({ error: e.message });
  }
});

router.get("/applications/:id/payments", authRequired, async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ error: "Not found" });
  if (req.user.role === "borrower" && String(app.borrowerId) !== String(req.user._id))
    return res.status(403).json({ error: "Forbidden" });
  const list = await Payment.find({ applicationId: app._id }).sort({ paidAt: -1 });
  res.json(list);
});

export default router;
