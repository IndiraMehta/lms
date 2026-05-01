import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const u = await login(email, password);
      nav(u.role === "borrower" ? "/my-loans" : "/dashboard");
    } catch (e) { setErr(e.response?.data?.error || e.message); }
  };

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <div className="card">
        <h1 className="text-2xl font-bold">Login</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><label className="label">Email</label><input className="input" value={email} onChange={(e)=>setEmail(e.target.value)} /></div>
          <div><label className="label">Password</label><input type="password" className="input" value={password} onChange={(e)=>setPassword(e.target.value)} /></div>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button className="btn w-full" type="submit">Login</button>
        </form>
        <p className="mt-4 text-sm text-slate-600">No account? <Link to="/signup" className="text-blue-600">Sign up</Link></p>
      </div>
    </main>
  );
}
