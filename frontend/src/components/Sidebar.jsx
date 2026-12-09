import { NavLink } from "react-router-dom";
import { logout } from "../lib/auth";

const links = [
  { to: "/dashboard", label: "Overview", icon: "🏠" },
  { to: "/dashboard/tasks", label: "Daily Tasks", icon: "✅" },
  { to: "/dashboard/referrals", label: "Referrals", icon: "👥" },
  { to: "/dashboard/transfer", label: "Transfer", icon: "✈️" },
  { to: "/dashboard/transactions", label: "Transactions", icon: "⇄" },
  { to: "/dashboard/profile", label: "Profile", icon: "👤" },
];

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-44 flex-col bg-[#1a3c2e] text-white">
      {/* logo */}
      <div className="flex items-center gap-2 px-5 py-5 border-b border-white/10">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-yellow-400 text-lg">🎁</div>
        <div>
          <div className="text-sm font-bold leading-tight">Chella</div>
          <div className="text-[10px] text-green-300 leading-tight">Earn · Refer · Grow</div>
        </div>
      </div>

      {/* nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/dashboard"}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#2d6a4f] text-white"
                  : "text-green-100/70 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <span className="text-base">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* invite friends CTA */}
      <div className="mx-3 mb-4 rounded-2xl bg-[#2d6a4f] p-4 text-center">
        <div className="text-2xl mb-1">🏆</div>
        <p className="text-xs font-semibold text-white">Invite Friends</p>
        <p className="text-[10px] text-green-200">Earn More!</p>
        <NavLink
          to="/dashboard/referrals"
          className="mt-2 block rounded-full bg-yellow-400 py-1.5 text-[11px] font-bold text-green-900 hover:bg-yellow-300 transition"
        >
          Share Your Code →
        </NavLink>
      </div>

      <div className="px-5 pb-4 text-[10px] text-green-300/50">© 2026 Chella<br />All rights reserved.</div>
    </aside>
  );
}
