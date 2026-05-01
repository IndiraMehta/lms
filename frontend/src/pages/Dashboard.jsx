import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const fmtINR = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function Dashboard() {
  const { user, hasRole } = useAuth();
  const initial = hasRole("sanction") ? "APPLIED" : hasRole("disbursement") ? "APPROVED" : hasRole("collection") ? "DISBURSED" : "APPLIED";
  const [status, setStatus] = useState(initial);
  const [apps, setApps] = useState([]);
  const [busy, setBusy] = useState(null);

  const load = () => api.get(`/applications?status=${status}`).then((r) => setApps(r.data));
  useEffect(() => { load(); }, [status]);

  const act = async (id, fn) => { setBusy(id); try { await fn(); await load(); } catch (e) { alert(e.response?.data?.error || e.message); } finally { setBusy(null); } };

  const recordPayment = async (a) => {
    const amt = prompt(`Amount paid (₹) — total due ${fmtINR(a.totalRepayment)}:`);
    if (!amt) return;
    const utr = prompt("UTR (unique transaction reference):");
    if (!utr) return;
    await act(a._id, () => api.post(`/applications/${a._id}/payments`, { amount: Number(amt), utr }));
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Dashboard <span className="text-base font-normal text-slate-500">· {user.role}</span></h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {["APPLIED","APPROVED","DISBURSED","CLOSED","REJECTED"].map((s) => (
          <button key={s} onClick={()=>setStatus(s)} className={`rounded-md border px-3 py-1.5 text-sm ${status===s?"border-blue-600 bg-blue-50 text-blue-700":"border-slate-300 bg-white"}`}>{s}</button>
        ))}
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-2">Applicant</th><th className="px-4 py-2">PAN</th>
              <th className="px-4 py-2">Amount</th><th className="px-4 py-2">Tenure</th>
              <th className="px-4 py-2">Repayment</th><th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {apps.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No applications.</td></tr>}
            {apps.map((a) => (
              <tr key={a._id} className="border-t border-slate-200">
                <td className="px-4 py-2">{a.fullName}</td>
                <td className="px-4 py-2 font-mono">{a.pan}</td>
                <td className="px-4 py-2">{fmtINR(a.loanAmount)}</td>
                <td className="px-4 py-2">{a.tenureDays}d</td>
                <td className="px-4 py-2">{fmtINR(a.totalRepayment)}</td>
                <td className="px-4 py-2 space-x-2">
                  {hasRole("sanction") && a.status === "APPLIED" && (<>
                    <button className="btn" disabled={busy===a._id} onClick={()=>act(a._id, ()=>api.patch(`/applications/${a._id}/approve`))}>Approve</button>
                    <button className="btn-outline" disabled={busy===a._id} onClick={()=>{const r=prompt("Rejection reason:");if(r)act(a._id,()=>api.patch(`/applications/${a._id}/reject`,{reason:r}));}}>Reject</button>
                  </>)}
                  {hasRole("disbursement") && a.status === "APPROVED" && (
                    <button className="btn" disabled={busy===a._id} onClick={()=>act(a._id, ()=>api.patch(`/applications/${a._id}/disburse`))}>Disburse</button>
                  )}
                  {hasRole("collection") && a.status === "DISBURSED" && (
                    <button className="btn" disabled={busy===a._id} onClick={()=>recordPayment(a)}>Record payment</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
