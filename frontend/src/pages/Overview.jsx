import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { getCurrentUser } from "../lib/auth";
import Topbar from "../components/Topbar";

function Spinner() {
  return (
    <div className="flex items-center justify-center py-8">
      <svg className="h-6 w-6 animate-spin text-green-700" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
      </svg>
    </div>
  );
}

export default function Overview() {
  const user = getCurrentUser();
  const [profile, setProfile] = useState(null);
  const [rates, setRates] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [referralCode, setReferralCode] = useState("");
  const [referredUsers, setReferredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(null);
  const [copyMsg, setCopyMsg] = useState(false);

  useEffect(() => {
    if (!user) return;
    async function load() {
      try {
        const [profileRes, ratesRes, tasksRes, completedRes, txRes, codeRes, referredRes] =
          await Promise.allSettled([
            api.get(`/users/get-all`),
            api.get("/exchange-rate/todays-rate"),
            api.get("/tasks/daily-tasks"),
            api.get("/tasks/my-completed-tasks"),
            api.get("/transactions/history"),
            api.get("/users/my-referal-code"),
            api.get("/referrals/my-referred-users"),
          ]);

        // find current user profile from get-all
        if (profileRes.status === "fulfilled") {
          const all = profileRes.value.data;
          const me = all.find((u) => u.username === user.username);
          if (me) {
            setProfile(me);
            localStorage.setItem("userId", me.id);
          }
        }
        if (ratesRes.status === "fulfilled") setRates(ratesRes.value.data);
        if (tasksRes.status === "fulfilled") setTasks(tasksRes.value.data);
        if (completedRes.status === "fulfilled") setCompletedTasks(completedRes.value.data);
        if (txRes.status === "fulfilled") setTransactions(txRes.value.data.slice(0, 5));
        if (codeRes.status === "fulfilled") setReferralCode(codeRes.value.data.referralCode || "");
        if (referredRes.status === "fulfilled") setReferredUsers(referredRes.value.data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function completeTask(taskId) {
    setCompleting(taskId);
    try {
      await api.patch(`/tasks/complete/${taskId}`);
      setCompletedTasks((prev) => [...prev, { id: taskId }]);
    } catch {}
    setCompleting(null);
  }

  function copyCode() {
    navigator.clipboard.writeText(referralCode);
    setCopyMsg(true);
    setTimeout(() => setCopyMsg(false), 2000);
  }

  const isCompleted = (id) => completedTasks.some((t) => t.id === id);

  const usdEq = rates && profile ? (profile.amount * rates.usdRate).toFixed(2) : null;
  const eurEq = rates && profile ? (profile.amount * rates.eurRate).toFixed(2) : null;

  if (loading) return (
    <div className="flex-1 flex flex-col">
      <Topbar title={`Welcome back, ${user?.fullname?.split(" ")[0] || ""}  👋`} subtitle="Keep completing tasks and inviting friends to earn more rewards!" />
      <div className="flex-1 flex items-center justify-center"><Spinner /></div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col">
      <Topbar
        title={`Welcome back, ${user?.fullname?.split(" ")[0] || ""}  👋`}
        subtitle="Keep completing tasks and inviting friends to earn more rewards!"
      />

      <main className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* ── Row 1: Balance + Exchange + Transfer buttons ── */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto_auto]">
          {/* total balance */}
          <div className="rounded-2xl bg-gradient-to-br from-[#1a3c2e] to-[#2d6a4f] p-6 text-white flex items-center gap-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl">💰</div>
            <div>
              <p className="text-sm text-green-200">Total Balance</p>
              <p className="text-3xl font-extrabold tracking-tight">
                ETB {profile ? profile.amount.toLocaleString("en-US", { minimumFractionDigits: 2 }) : "—"}
              </p>
            </div>
          </div>

          {/* USD equivalent */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 flex items-center gap-3 min-w-[160px]">
            <span className="text-2xl">🇺🇸</span>
            <div>
              <p className="text-xs text-gray-500">USD Equivalent</p>
              <p className="text-xl font-bold text-gray-800">$ {usdEq ?? "—"}</p>
            </div>
          </div>

          {/* EUR equivalent */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 flex items-center gap-3 min-w-[160px]">
            <span className="text-2xl">🇪🇺</span>
            <div>
              <p className="text-xs text-gray-500">EUR Equivalent</p>
              <p className="text-xl font-bold text-gray-800">€ {eurEq ?? "—"}</p>
            </div>
          </div>
        </div>

        {/* exchange rate footnote */}
        {rates && (
          <p className="text-xs text-gray-400 -mt-3">
            ℹ️ Indicative exchange rates: 1 ETB = {rates.usdRate} USD &nbsp;|&nbsp; 1 ETB = {rates.eurRate} EUR
          </p>
        )}

        {/* Transfer + View Transactions */}
        <div className="flex gap-3">
          <Link
            to="/dashboard/transfer"
            className="flex items-center gap-2 rounded-xl bg-[#1a3c2e] px-5 py-3 text-sm font-semibold text-white hover:bg-[#2d6a4f] transition"
          >
            ✈️ Transfer Money
          </Link>
          <Link
            to="/dashboard/transactions"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
          >
            ⇄ View Transactions →
          </Link>
        </div>

        {/* ── Row 2: Stats cards ── */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total Earned", value: `ETB ${profile?.totalEarned?.toLocaleString() ?? "—"}`, icon: "🏆", color: "bg-yellow-50 border-yellow-100" },
            { label: "Referral Rewards", value: `ETB ${profile ? (profile.totalReferred * 20).toLocaleString() : "—"}`, icon: "👥", color: "bg-blue-50 border-blue-100" },
            { label: "People Referred", value: profile?.totalReferred ?? "—", icon: "👥", color: "bg-purple-50 border-purple-100" },
            { label: "Tasks Completed", value: completedTasks.length, icon: "✅", color: "bg-green-50 border-green-100" },
          ].map(({ label, value, icon, color }) => (
            <div key={label} className={`rounded-2xl border p-5 flex items-center gap-4 bg-white ${color}`}>
              <span className="text-2xl">{icon}</span>
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-xl font-bold text-gray-800">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Row 3: Daily Tasks + Referral Code ── */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* daily tasks */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-800 flex items-center gap-2">✅ Daily Tasks</h2>
              <Link to="/dashboard/tasks" className="text-xs text-green-700 font-medium hover:underline">View All →</Link>
            </div>
            {tasks.length === 0 ? (
              <p className="text-sm text-gray-400">No tasks today. <button onClick={() => api.get("/tasks/create-daily-tasks")} className="text-green-700 underline">Generate tasks</button></p>
            ) : (
              <ul className="space-y-3">
                {tasks.slice(0, 3).map((task, i) => {
                  const done = isCompleted(task.id);
                  const taskIcons = ["▶️", "🔗", "⭐", "🎯", "📌"];
                  return (
                    <li key={task.id} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{taskIcons[i % taskIcons.length]}</span>
                        <div>
                          <p className="text-sm font-medium text-gray-800">{task.title}</p>
                          <p className="text-xs text-gray-400">Complete to earn +ETB {task.rewardAmount}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold text-green-700">+ETB {task.rewardAmount}</span>
                        {done ? (
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">✓ Completed</span>
                        ) : (
                          <button
                            onClick={() => completeTask(task.id)}
                            disabled={completing === task.id}
                            className="rounded-full bg-[#1a3c2e] px-3 py-1 text-xs font-semibold text-white hover:bg-[#2d6a4f] disabled:opacity-50 transition"
                          >
                            {completing === task.id ? "..." : "Complete"}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* referral code */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-800 flex items-center gap-2">👥 Your Referral Code</h2>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex-1 rounded-xl border-2 border-dashed border-green-300 bg-green-50 py-3 px-4 text-center">
                <span className="text-xl font-extrabold tracking-widest text-green-800">{referralCode || "—"}</span>
              </div>
              <button
                onClick={copyCode}
                className="rounded-xl bg-[#1a3c2e] px-4 py-3 text-sm font-semibold text-white hover:bg-[#2d6a4f] transition"
              >
                {copyMsg ? "✓ Copied!" : "📋 Copy"}
              </button>
            </div>
            <p className="text-sm text-gray-600 flex items-center gap-1">🎁 Invite friends, earn <strong className="text-green-700"> ETB 20</strong> per referral</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-sm text-gray-500">People You Referred: <strong className="text-gray-800">{profile?.totalReferred ?? "—"}</strong></p>
              <Link to="/dashboard/referrals" className="text-xs text-green-700 font-medium hover:underline">View Referrals →</Link>
            </div>
          </div>
        </div>

        {/* ── Row 4: Recent Transactions ── */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">⇄ Recent Transactions</h2>
            <Link to="/dashboard/transactions" className="text-xs text-green-700 font-medium hover:underline">View All →</Link>
          </div>
          {transactions.length === 0 ? (
            <p className="text-sm text-gray-400">No transactions yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-gray-400 border-b border-gray-100">
                    <th className="text-left pb-2 font-medium">Date</th>
                    <th className="text-left pb-2 font-medium">Description</th>
                    <th className="text-left pb-2 font-medium">Type</th>
                    <th className="text-left pb-2 font-medium">Amount</th>
                    <th className="text-left pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {transactions.map((tx) => {
                    const isSender = tx.senderUsername === user?.username;
                    return (
                      <tr key={tx.id} className="text-gray-700">
                        <td className="py-2.5 pr-4 text-xs text-gray-400 whitespace-nowrap">
                          {new Date(tx.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </td>
                        <td className="py-2.5 pr-4">
                          {isSender ? `Transfer to ${tx.receiverUsername}` : `Transfer from ${tx.senderUsername}`}
                        </td>
                        <td className="py-2.5 pr-4">
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${isSender ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700"}`}>
                            Transfer
                          </span>
                        </td>
                        <td className={`py-2.5 pr-4 font-semibold ${isSender ? "text-red-500" : "text-green-600"}`}>
                          {isSender ? "-" : "+"}ETB {tx.amount?.toFixed(2)}
                        </td>
                        <td className="py-2.5">
                          <span className="flex items-center gap-1 text-xs text-green-700">
                            ✅ {tx.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
