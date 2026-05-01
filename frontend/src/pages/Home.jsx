import { Link } from "react-router-dom";

const accounts = [
  ["admin@lms.test", "Admin@1234", "admin"],
  ["sales@lms.test", "Sales@1234", "sales"],
  ["sanction@lms.test", "Sanction@1234", "sanction"],
  ["disbursement@lms.test", "Disburse@1234", "disbursement"],
  ["collection@lms.test", "Collect@1234", "collection"],
  ["borrower@lms.test", "Borrow@1234", "borrower"],
];

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold tracking-tight">Fast, transparent personal loans</h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        Apply in 4 steps. Instant eligibility check. Simple Interest pricing.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/signup" className="btn">Get started</Link>
        <Link to="/login" className="btn-outline">Login</Link>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Demo accounts (run <code className="rounded bg-slate-100 px-1">npm run seed</code> first)</h2>
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr><th className="px-4 py-2">Role</th><th className="px-4 py-2">Email</th><th className="px-4 py-2">Password</th></tr>
            </thead>
            <tbody>
              {accounts.map(([e, p, r]) => (
                <tr key={e} className="border-t border-slate-200">
                  <td className="px-4 py-2 font-medium">{r}</td>
                  <td className="px-4 py-2 font-mono">{e}</td>
                  <td className="px-4 py-2 font-mono">{p}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
