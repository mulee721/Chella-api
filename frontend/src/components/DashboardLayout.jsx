import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import { getToken } from "../lib/auth";

export default function DashboardLayout() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!getToken()) navigate("/login", { replace: true });
  }, [navigate]);

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      <Sidebar />
      <div className="ml-44 flex-1 flex flex-col min-h-screen">
        <Outlet />
      </div>
    </div>
  );
}
