import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import Topbar from "../components/Topbar";

export default function Transfer() {
  const [receiverUsername, setReceiverUsername] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess(null);
    setLoading(true);
    try {
      const { data } = await api.post("/transactions/transfer", {
        receiverUsername,
        amount: Number(amount),
      });
      setSuccess(data);
      setReceiverUsername("");
      setAmount("");
    } catch (err) {
      const msg = err.response?.data?.message || "Transfer failed.";
      setError(Array.isArray(msg) ? msg[0] : msg);
    } finally { setLoading(false); }
  }

  return (
    <div className="flex-1 flex flex-col">
      <Topbar title="Transfer Money" subtitle="Send ETB to any registered user. Min ETB 10, Max ETB 150." />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-lg mx-auto">

          {success && (
            <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-5">
              <p className="font-semibold text-green-700">✅ Transfer successful!</p>
              <p className="text-sm text-gray-600 mt-1">
                Sent <strong>ETB {success.amount}</strong> to <strong>@{success.receiverUsername}</strong>
              </p>
              <Link to="/dashboard/transactions" className="mt-2 inline-block text-xs text-green-700 underline">View in transactions →</Link>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              ⚠️ {error}
            </div>
          )}

          <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-5">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50">
              <span className="text-3xl">✈️</span>
              <div>
                <p className="text-sm font-semibold text-gray-800">Send Money</p>
                <p className="text-xs text-gray-500">Transfer instantly to any Chella user</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Receiver Username</label>
                <input
                  required
                  value={receiverUsername}
                  onChange={(e) => setReceiverUsername(e.target.value)}
                  placeholder="e.g. janedoe"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (ETB)</label>
                <input
                  required
                  type="number"
                  min={10}
                  max={150}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="10 – 150"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition"
                />
                <p className="mt-1 text-xs text-gray-400">Minimum: ETB 10 · Maximum: ETB 150</p>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#1a3c2e] py-3.5 text-sm font-semibold text-white hover:bg-[#2d6a4f] transition disabled:opacity-60"
              >
                {loading ? "Sending…" : "Send Money"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
