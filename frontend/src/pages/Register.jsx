import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullname: "",
    username: "",
    password: "",
    referredBy: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(key) {
    return (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const body = { ...form };
      if (!body.referredBy) delete body.referredBy;
      await api.post("/users/register", body);
      navigate("/login");
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed.";
      setError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setLoading(false);
    }
  }

  const input =
    "w-full rounded-xl border border-slate-800 bg-slate-900/70 py-3 px-4 text-sm text-slate-100 placeholder-slate-600 transition outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 py-12 font-sans text-slate-100">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xl">
            💰
          </div>
          <span className="text-xl font-bold">Chella</span>
        </div>

        <h2 className="text-3xl font-bold tracking-tight">Create account</h2>
        <p className="mt-2 text-sm text-slate-400">
          Join and start earning from day one.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              ⚠️ {error}
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Full name</label>
            <input required value={form.fullname} onChange={update("fullname")} placeholder="John Doe" className={input} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Username</label>
            <input required value={form.username} onChange={update("username")} placeholder="johndoe" className={input} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Password</label>
            <input required type="password" value={form.password} onChange={update("password")} placeholder="••••••••" className={input} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Referral code <span className="text-slate-500">(optional)</span>
            </label>
            <input value={form.referredBy} onChange={update("referredBy")} placeholder="X7K2PQ" className={input} />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-400 hover:to-fuchsia-400 disabled:opacity-60"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-indigo-400 hover:text-indigo-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
