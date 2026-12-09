import { getCurrentUser, logout } from "../lib/auth";

export default function Topbar({ title, subtitle }) {
  const user = getCurrentUser();
  const initials = user?.fullname
    ? user.fullname.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-100">
      <div>
        <h1 className="text-lg font-bold text-gray-800">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={logout}
          className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 transition"
        >
          Logout
        </button>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1a3c2e] text-sm font-bold text-white">
          {initials}
        </div>
      </div>
    </header>
  );
}
