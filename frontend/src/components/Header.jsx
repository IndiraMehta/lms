import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Header() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold text-blue-600">LoanFlow</Link>
        <nav className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              {user.role === "borrower" && <Link to="/apply" className="hover:text-blue-600">Apply</Link>}
              {user.role === "borrower" && <Link to="/my-loans" className="hover:text-blue-600">My Loans</Link>}
              {user.role !== "borrower" && <Link to="/dashboard" className="hover:text-blue-600">Dashboard</Link>}
              <span className="text-slate-500">{user.email} · <span className="font-medium">{user.role}</span></span>
              <button className="btn-outline" onClick={() => { logout(); nav("/"); }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-blue-600">Login</Link>
              <Link to="/signup" className="btn">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
