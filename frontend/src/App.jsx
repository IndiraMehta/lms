import { Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Apply from "./pages/Apply.jsx";
import MyLoans from "./pages/MyLoans.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/apply" element={<ProtectedRoute roles={["borrower"]}><Apply /></ProtectedRoute>} />
        <Route path="/my-loans" element={<ProtectedRoute roles={["borrower"]}><MyLoans /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute roles={["sales","sanction","disbursement","collection"]}><Dashboard /></ProtectedRoute>} />
        <Route path="*" element={<div className="p-8 text-center">404 — Not found</div>} />
      </Routes>
    </>
  );
}
