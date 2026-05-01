import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", fullName: "" });
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try { await signup(form.email, form.password, form.fullName); nav("/apply"); }
    catch (e) { setErr(e.response?.data?.error || e.message); }
  };

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <div className="card">
        <h1 className="text-2xl font-bold">Create account</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><label className="label">Full name</label><input className="input" value={form.fullName} onChange={(e)=>setForm({...form,fullName:e.target.value})} /></div>
          <div><label className="label">Email</label><input className="input" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} /></div>
          <div><label className="label">Password</label><input type="password" className="input" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} /></div>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button className="btn w-full" type="submit">Sign up</button>
        </form>
        <p className="mt-4 text-sm text-slate-600">Have an account? <Link to="/login" className="text-blue-600">Login</Link></p>
      </div>
    </main>
  );
}
