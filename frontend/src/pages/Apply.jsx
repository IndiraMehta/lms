import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const calcInterest = (p, r, t) => (p * r * t) / (365 * 100);
const fmtINR = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function Apply() {
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    fullName: "", pan: "", dob: "", monthlySalary: "", employmentMode: "SALARIED",
    salarySlipUrl: null, loanAmount: 100000, tenureDays: 90,
  });
  const [breErr, setBreErr] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const interest = calcInterest(form.loanAmount, 12, form.tenureDays);
  const repayment = form.loanAmount + interest;

  const runBRE = () => {
    setBreErr("");
    const pan = form.pan.toUpperCase();
    if (!PAN_REGEX.test(pan)) return setBreErr("Invalid PAN format.");
    const age = new Date().getFullYear() - new Date(form.dob).getFullYear();
    if (age < 23 || age > 50) return setBreErr(`Age must be 23–50 (you are ${age}).`);
    if (Number(form.monthlySalary) < 25000) return setBreErr("Monthly salary must be ≥ ₹25,000.");
    if (form.employmentMode === "UNEMPLOYED") return setBreErr("Unemployed not eligible.");
    setStep(3);
  };

  const upload = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData(); fd.append("file", file);
      const { data } = await api.post("/upload/salary-slip", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setForm({ ...form, salarySlipUrl: data.url });
      setStep(4);
    } catch (e) { alert(e.response?.data?.error || e.message); }
    finally { setBusy(false); }
  };

  const submit = async () => {
    setBusy(true);
    try {
      await api.post("/applications", {
        fullName: form.fullName, pan: form.pan.toUpperCase(), dateOfBirth: form.dob,
        monthlySalary: Number(form.monthlySalary), employmentMode: form.employmentMode,
        salarySlipUrl: form.salarySlipUrl, loanAmount: Number(form.loanAmount),
        tenureDays: Number(form.tenureDays),
      });
      nav("/my-loans");
    } catch (e) { alert(e.response?.data?.error || e.message); }
    finally { setBusy(false); }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Loan Application</h1>
      <p className="mt-1 text-sm text-slate-500">Step {step} of 4</p>
      <div className="mt-3 h-2 rounded bg-slate-200"><div className="h-2 rounded bg-blue-600 transition-all" style={{ width: `${step*25}%` }} /></div>

      <div className="mt-8 card">
        {step === 1 && (
          <>
            <h2 className="text-xl font-semibold">Welcome</h2>
            <p className="mt-2 text-slate-600">Click continue to enter your details.</p>
            <button className="btn mt-6" onClick={() => setStep(2)}>Continue</button>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-xl font-semibold">Personal details</h2>
            <p className="mt-1 text-sm text-slate-500">Eligibility: age 23–50, salary ≥ ₹25k, valid PAN, employed.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2"><label className="label">Full name</label><input className="input" value={form.fullName} onChange={(e)=>setForm({...form,fullName:e.target.value})} /></div>
              <div><label className="label">PAN</label><input className="input" value={form.pan} maxLength={10} onChange={(e)=>setForm({...form,pan:e.target.value.toUpperCase()})} placeholder="ABCDE1234F" /></div>
              <div><label className="label">Date of birth</label><input type="date" className="input" value={form.dob} onChange={(e)=>setForm({...form,dob:e.target.value})} /></div>
              <div><label className="label">Monthly salary (₹)</label><input type="number" className="input" value={form.monthlySalary} onChange={(e)=>setForm({...form,monthlySalary:e.target.value})} /></div>
              <div><label className="label">Employment</label>
                <select className="input" value={form.employmentMode} onChange={(e)=>setForm({...form,employmentMode:e.target.value})}>
                  <option value="SALARIED">Salaried</option>
                  <option value="SELF_EMPLOYED">Self-employed</option>
                  <option value="UNEMPLOYED">Unemployed</option>
                </select>
              </div>
            </div>
            {breErr && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{breErr}</p>}
            <div className="mt-6 flex justify-end"><button className="btn" onClick={runBRE}>Run eligibility check</button></div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="text-xl font-semibold">Upload salary slip</h2>
            <p className="mt-1 text-sm text-slate-500">PDF/JPG/PNG · max 5MB</p>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="input mt-6" onChange={(e)=>setFile(e.target.files?.[0]||null)} />
            <div className="mt-6 flex justify-between">
              <button className="btn-outline" onClick={()=>setStep(2)}>Back</button>
              <button className="btn" disabled={!file||busy} onClick={upload}>{busy?"Uploading…":"Upload & continue"}</button>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="text-xl font-semibold">Loan configuration</h2>
            <p className="mt-1 text-sm text-slate-500">Interest fixed at 12% p.a. (Simple Interest)</p>
            <div className="mt-6 space-y-6">
              <div>
                <div className="flex justify-between"><label className="label">Amount</label><span className="font-mono text-sm">{fmtINR(form.loanAmount)}</span></div>
                <input type="range" min={50000} max={500000} step={5000} value={form.loanAmount} onChange={(e)=>setForm({...form,loanAmount:Number(e.target.value)})} className="w-full" />
              </div>
              <div>
                <div className="flex justify-between"><label className="label">Tenure (days)</label><span className="font-mono text-sm">{form.tenureDays}</span></div>
                <input type="range" min={30} max={365} step={1} value={form.tenureDays} onChange={(e)=>setForm({...form,tenureDays:Number(e.target.value)})} className="w-full" />
              </div>
              <div className="rounded-lg bg-slate-100 p-4 text-sm">
                <div className="grid grid-cols-3 gap-4">
                  <div><div className="text-xs text-slate-500">Principal</div><div className="font-semibold">{fmtINR(form.loanAmount)}</div></div>
                  <div><div className="text-xs text-slate-500">Interest</div><div className="font-semibold">{fmtINR(interest)}</div></div>
                  <div><div className="text-xs text-slate-500">Total repayment</div><div className="font-semibold text-blue-700">{fmtINR(repayment)}</div></div>
                </div>
                <p className="mt-3 text-xs text-slate-500">SI = (P × R × T) / (365 × 100)</p>
              </div>
            </div>
            <div className="mt-6 flex justify-between">
              <button className="btn-outline" onClick={()=>setStep(3)}>Back</button>
              <button className="btn" disabled={busy} onClick={submit}>{busy?"Submitting…":"Apply for loan"}</button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
