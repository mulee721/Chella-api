import { useEffect, useState } from "react";
import api from "../api/client";
import { getCurrentUser } from "../lib/auth";
import Topbar from "../components/Topbar";

export default function Transactions() {
  const user = getCurrentUser();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/transactions/history")
      .then((r) => setTransactions(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex-1 flex flex-col">
      <Topbar title="Transactions" subtitle="Your full transfer history — sent and received." />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          {loading ? (
            <p className="text-sm text-gray-400">Loading…</p>
          ) : transactions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 p-10 text-center">
              <p className="text-gray-400">No transactions yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-gray-400 border-b border-gray-100">
                    <th className="text-left pb-3 font-medium pr-4">Date</th>
                    <th className="text-left pb-3 font-medium pr-4">Description</th>
                    <th className="text-left pb-3 font-medium pr-4">Type</th>
                    <th className="text-left pb-3 font-medium pr-4">Amount</th>
                    <th className="text-left pb-3 font-medium pr-4">Currency</th>
                    <th className="text-left pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {transactions.map((tx) => {
                    const isSender = tx.senderUsername === user?.username;
                    return (
                      <tr key={tx.id} className="text-gray-700 hover:bg-gray-50 transition">
                        <td className="py-3 pr-4 text-xs text-gray-400 whitespace-nowrap">
                          {new Date(tx.createdAt).toLocaleString("en-US", {
                            month: "short", day: "numeric", year: "numeric",
                            hour: "2-digit", minute: "2-digit"
                          })}
                        </td>
                        <td className="py-3 pr-4">
                          {isSender
                            ? `Transfer to ${tx.receiverFullName || tx.receiverUsername}`
                            : `Transfer from ${tx.senderFullName || tx.senderUsername}`}
                        </td>
                        <td className="py-3 pr-4">
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${isSender ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700"}`}>
                            Transfer
                          </span>
                        </td>
                        <td className={`py-3 pr-4 font-semibold ${isSender ? "text-red-500" : "text-green-600"}`}>
                          {isSender ? "-" : "+"}ETB {tx.amount?.toFixed(2)}
                        </td>
                        <td className="py-3 pr-4 text-xs text-gray-500">{tx.currency || "ETB"}</td>
                        <td className="py-3">
                          <span className="flex items-center gap-1 text-xs text-green-700 font-medium">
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
