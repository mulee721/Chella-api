import { useEffect, useState } from "react";
import api from "../api/client";
import Topbar from "../components/Topbar";

export default function Referrals() {
  const [referralCode, setReferralCode] = useState("");
  const [referrer, setReferrer] = useState(null);
  const [referredUsers, setReferredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copyMsg, setCopyMsg] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [codeRes, referredRes, referrerRes] = await Promise.allSettled([
          api.get("/users/my-referal-code"),
          api.get("/referrals/my-referred-users"),
          api.get("/referrals/get-my-referrer"),
        ]);
        if (codeRes.status === "fulfilled") setReferralCode(codeRes.value.data.referralCode || "");
        if (referredRes.status === "fulfilled") setReferredUsers(referredRes.value.data);
        if (referrerRes.status === "fulfilled") setReferrer(referrerRes.value.data);
      } finally { setLoading(false); }
    }
    load();
  }, []);

  function copyCode() {
    navigator.clipboard.writeText(referralCode);
    setCopyMsg(true);
    setTimeout(() => setCopyMsg(false), 2000);
  }

  return (
    <div className="flex-1 flex flex-col">
      <Topbar title="Referrals" subtitle="Invite friends and earn ETB 20 for each one who joins." />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* referral code card */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6">
          <h2 className="text-base font-bold text-gray-800 mb-4">👥 Your Referral Code</h2>
          <div className="flex items-center gap-3">
            <div className="flex-1 rounded-xl border-2 border-dashed border-green-300 bg-green-50 py-4 px-5 text-center">
              <span className="text-2xl font-extrabold tracking-widest text-green-800">{referralCode || "—"}</span>
            </div>
            <button
              onClick={copyCode}
              className="rounded-xl bg-[#1a3c2e] px-5 py-4 text-sm font-semibold text-white hover:bg-[#2d6a4f] transition"
            >
              {copyMsg ? "✓ Copied!" : "📋 Copy"}
            </button>
          </div>
          <p className="mt-3 text-sm text-gray-500">🎁 Share this code with friends. Each friend who registers with it earns you <strong className="text-green-700">ETB 20</strong>.</p>
        </div>

        {/* stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 flex items-center gap-4">
            <span className="text-3xl">👥</span>
            <div>
              <p className="text-xs text-gray-500">People You Referred</p>
              <p className="text-2xl font-bold text-gray-800">{referredUsers.length}</p>
            </div>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 flex items-center gap-4">
            <span className="text-3xl">💰</span>
            <div>
              <p className="text-xs text-gray-500">Total Referral Earnings</p>
              <p className="text-2xl font-bold text-gray-800">ETB {(referredUsers.length * 20).toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* who referred you */}
        {referrer && (
          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
            <p className="text-sm font-semibold text-blue-700">You were referred by:</p>
            <p className="text-base font-bold text-gray-800 mt-1">
              {referrer.referrerFullname || referrer.referrerUsername || "—"}
              {referrer.referrerUsername && ` (@${referrer.referrerUsername})`}
            </p>
          </div>
        )}

        {/* referred users list */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <h2 className="text-base font-bold text-gray-800 mb-4">People You Referred</h2>
          {loading ? (
            <p className="text-sm text-gray-400">Loading…</p>
          ) : referredUsers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center">
              <p className="text-gray-400 text-sm">No referrals yet. Share your code to start earning!</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {referredUsers.map((r, i) => (
                <li key={r.id || i} className="py-3 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-700">
                    {(r.referredUserFullname || r.referredUserUsername || "?")[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{r.referredUserFullname || "—"}</p>
                    <p className="text-xs text-gray-400">@{r.referredUserUsername || "—"}</p>
                  </div>
                  <span className="ml-auto text-xs font-semibold text-green-700">+ETB 20</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
