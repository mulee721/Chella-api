import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/users/login", { username, password });
      localStorage.setItem("accessToken", data.accessToken);
      setSuccess(true);
      // TODO: navigate to the dashboard once it exists
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Something went wrong. Please try again.";
      setError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans lg:grid lg:grid-cols-2">
      {/* ---------- left: brand panel ---------- */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 lg:flex lg:flex-col lg:justify-between lg:p-14 xl:p-20">
        {/* decorative glow blobs */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-24 -right-16 h-80 w-80 animate-float rounded-full bg-fuchsia-400/20 blur-3xl" />

        <div className="relative animate-fade-up">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl backdrop-blur">
              💰
            </div>
            <span className="text-2xl font-bold tracking-tight">Chella</span>
          </div>

          <h1 className="mt-16 max-w-md text-4xl leading-tight font-extrabold tracking-tight xl:text-5xl">
            Earn rewards for every day you show up.
          </h1>
          <p className="mt-5 max-w-md text-lg text-indigo-100/80">
            Complete daily tasks, invite friends with your referral code, and
            watch your balance grow — all in one place.
          </p>
        </div>

        <ul className="relative mt-12 space-y-4 animate-fade-up [animation-delay:150ms]">
          {[
            ["🎯", "5 fresh tasks every day"],
            ["🤝", "+20 bonus for every friend you refer"],
            ["💸", "Instant transfers between users"],
            ["💱", "Live USD / EUR / ETB exchange rates"],
          ].map(([icon, text]) => (
            <li key={text} className="flex items-center gap-3 text-indigo-50">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                {icon}
              </span>
              <span className="text-[15px]">{text}</span>
            </li>
          ))}
        </ul>

        <p className="relative text-sm text-indigo-100/60">
          © 2026 Chella. All rights reserved.
        </p>
      </div>

      {/* ---------- right: form ---------- */}
      <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12 sm:px-12 lg:min-h-0">
        {/* mobile logo */}
        <div className="mb-10 flex items-center gap-3 lg:hidden">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xl">
            💰
          </div>
          <span className="text-xl font-bold">Chella</span>
        </div>

        <div className="w-full max-w-md animate-fade-up">
          <h2 className="text-3xl font-bold tracking-tight">Welcome back</h2>
          <p className="mt-2 text-sm text-slate-400">
            Sign in to your account to continue earning.
          </p>

          {success ? (
            <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
              <div className="text-3xl">✅</div>
              <p className="mt-2 font-semibold text-emerald-300">
                Logged in successfully!
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Your access token is stored. Dashboard coming soon.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                  ⚠️ {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="username"
                  className="mb-1.5 block text-sm font-medium text-slate-300"
                >
                  Username
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500">
                    👤
                  </span>
                  <input
                    id="username"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="johndoe"
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/70 py-3 pr-4 pl-11 text-sm text-slate-100 placeholder-slate-600 transition outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-300"
                >
                  Password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500">
                    🔒
                  </span>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/70 py-3 pr-12 pl-11 text-sm text-slate-100 placeholder-slate-600 transition outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:text-slate-300"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-400 hover:to-fuchsia-400 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    Signing you in…
                  </span>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>
          )}

          <p className="mt-8 text-center text-sm text-slate-400">
            New to Chella?{" "}
            <Link
              to="/register"
              className="font-semibold text-indigo-400 transition hover:text-indigo-300"
            >
              Create an account
            </Link>
          </p>

          <p className="mt-3 text-center text-xs text-slate-600">
            Demo backend runs at localhost:3000 — make sure it's running.
          </p>
        </div>
      </div>
    </div>
  );
}
