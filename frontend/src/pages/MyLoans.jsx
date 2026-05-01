import { useEffect, useState } from "react";
import api from "../api/axios.js";

const fmtINR = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
const statusColor = (s) => ({
  APPLIED: "bg-yellow-100 text-yellow-800", APPROVED: "bg-blue-100 text-blue-800",
  REJECTED: "bg-red-100 text-red-800", DISBURSED: "bg-emerald-100 text-emerald-800",
  CLOSED: "bg-slate-200 text-slate-700",
}[s] || "bg-slate-100");

export default function MyLoans() {
  const [apps, setApps] = useState([]);
  useEffect(() => { api.get("/applications/mine").then((r) => setApps(r.data)); }, []);
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">My Loans</h1>
      <div className="mt-6 space-y-4">
        {apps.length === 0 && <div className="card text-center text-slate-500">No applications yet.</div>}
        {apps.map((a) => (
          <div key={a._id} className="card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-lg font-semibold">{fmtINR(a.loanAmount)} · {a.tenureDays} days</div>
                <div className="text-sm text-slate-500">Repay {fmtINR(a.totalRepayment)} · Applied {new Date(a.createdAt).toLocaleDateString()}</div>
              </div>
              <span className={`badge ${statusColor(a.status)}`}>{a.status}</span>
            </div>
            {a.rejectionReason && <p className="mt-3 text-sm text-red-600">Reason: {a.rejectionReason}</p>}
          </div>
        ))}
      </div>
    </main>
  );
}
