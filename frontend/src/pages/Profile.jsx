import { useEffect, useState } from "react";
import api from "../api/client";
import { getCurrentUser } from "../lib/auth";
import Topbar from "../components/Topbar";

export default function Profile() {
  const user = getCurrentUser();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullname: "", username: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const { data: all } = await api.get("/users/get-all");
        const me = all.find((u) => u.username === user?.username);
        if (me) {
          setProfile(me);
          setForm({ fullname: me.fullName || "", username: me.username || "" });
          localStorage.setItem("userId", me.id);
        }
      } finally { setLoading(false); }
    }
    load();
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMsg("");
    try {
      const { data } = await api.patch(`/users/update-profile/${profile.id}`, {
        ...(form.fullname && form.fullname !== profile.fullName ? { fullname: form.fullname } : {}),
        ...(form.username && form.username !== profile.username ? { username: form.username } : {}),
      });
      setProfile(data);
      setMsg("Profile updated!");
      setEditing(false);
    } catch (err) {
      const m = err.response?.data?.message || "Update failed.";
      setError(Array.isArray(m) ? m[0] : m);
    } finally { setSaving(false); }
  }

  const initials = profile?.fullName
    ? profile.fullName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div className="flex-1 flex flex-col">
      <Topbar title="Profile" subtitle="Manage your account details." />
      <main className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <p className="text-sm text-gray-400">Loading…</p>
        ) : (
          <div className="max-w-lg mx-auto space-y-6">
            {/* avatar + name */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 flex items-center gap-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1a3c2e] text-2xl font-bold text-white">
                {initials}
              </div>
              <div>
                <p className="text-xl font-bold text-gray-800">{profile?.fullName}</p>
                <p className="text-sm text-gray-400">@{profile?.username}</p>
              </div>
            </div>

            {/* stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Balance", value: `ETB ${profile?.amount?.toLocaleString()}` },
                { label: "Total Earned", value: `ETB ${profile?.totalEarned?.toLocaleString()}` },
                { label: "Referred", value: profile?.totalReferred },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-xl border border-gray-100 bg-white p-4 text-center">
                  <p className="text-xs text-gray-400">{label}</p>
                  <p className="text-base font-bold text-gray-800">{value}</p>
                </div>
              ))}
            </div>

            {/* edit form */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-gray-800">Account Details</h3>
                {!editing && (
                  <button onClick={() => setEditing(true)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 transition">
                    Edit
                  </button>
                )}
              </div>

              {msg && <p className="mb-3 text-sm text-green-600">✅ {msg}</p>}
              {error && <p className="mb-3 text-sm text-red-500">⚠️ {error}</p>}

              {editing ? (
                <form onSubmit={saveProfile} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      value={form.fullname}
                      onChange={(e) => setForm((f) => ({ ...f, fullname: e.target.value }))}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                    <input
                      value={form.username}
                      onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" disabled={saving} className="rounded-xl bg-[#1a3c2e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2d6a4f] transition disabled:opacity-60">
                      {saving ? "Saving…" : "Save Changes"}
                    </button>
                    <button type="button" onClick={() => { setEditing(false); setError(""); }} className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="space-y-3 text-sm">
                  {[
                    ["Full Name", profile?.fullName],
                    ["Username", `@${profile?.username}`],
                    ["Referral Code", profile?.referralCode || "—"],
                    ["Referred By", profile?.refferedBy || "None"],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between border-b border-gray-50 pb-2">
                      <dt className="text-gray-500">{label}</dt>
                      <dd className="font-medium text-gray-800">{val}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
