import { useEffect, useState } from "react";
import api from "../api/client";
import Topbar from "../components/Topbar";

const TASK_ICONS = ["▶️", "🔗", "⭐", "🎯", "📌"];

export default function DailyTasks() {
  const [tasks, setTasks] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [completing, setCompleting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const [t, c] = await Promise.allSettled([
        api.get("/tasks/daily-tasks"),
        api.get("/tasks/my-completed-tasks"),
      ]);
      if (t.status === "fulfilled") setTasks(t.value.data);
      if (c.status === "fulfilled") setCompleted(c.value.data);
    } finally { setLoading(false); }
  }

  async function generate() {
    setGenerating(true);
    try {
      await api.get("/tasks/create-daily-tasks");
      await load();
      setMsg("Tasks generated!");
    } catch { setMsg("Already have enough tasks today."); }
    setGenerating(false);
    setTimeout(() => setMsg(""), 3000);
  }

  async function completeTask(taskId) {
    setCompleting(taskId);
    try {
      await api.patch(`/tasks/complete/${taskId}`);
      setCompleted((prev) => [...prev, { id: taskId }]);
      setMsg("+ETB 10 added to your earnings!");
      setTimeout(() => setMsg(""), 3000);
    } catch (err) {
      setMsg(err.response?.data?.message || "Error completing task.");
      setTimeout(() => setMsg(""), 3000);
    }
    setCompleting(null);
  }

  const isDone = (id) => completed.some((t) => t.id === id);

  return (
    <div className="flex-1 flex flex-col">
      <Topbar title="Daily Tasks" subtitle="Complete tasks to earn ETB rewards every day." />
      <main className="flex-1 overflow-y-auto p-6">
        {msg && (
          <div className="mb-4 rounded-xl bg-green-50 border border-green-200 px-4 py-2 text-sm text-green-700">{msg}</div>
        )}

        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">{completed.length} of {tasks.length} tasks completed today</p>
          <button
            onClick={generate}
            disabled={generating}
            className="rounded-xl bg-[#1a3c2e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2d6a4f] transition disabled:opacity-50"
          >
            {generating ? "Generating…" : "Generate Today's Tasks"}
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-gray-400">Loading…</p>
        ) : tasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
            <p className="text-gray-400 text-sm">No tasks yet for today.</p>
            <button onClick={generate} className="mt-3 rounded-xl bg-[#1a3c2e] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2d6a4f] transition">
              Generate Tasks
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task, i) => {
              const done = isDone(task.id);
              return (
                <div key={task.id} className={`rounded-2xl border bg-white p-5 flex items-center justify-between gap-4 ${done ? "opacity-70" : ""}`}>
                  <div className="flex items-center gap-4">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${done ? "bg-gray-100" : "bg-green-50"}`}>
                      {TASK_ICONS[i % TASK_ICONS.length]}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{task.title}</p>
                      <p className="text-xs text-gray-400">Reward: +ETB {task.rewardAmount}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-bold text-green-700">+ETB {task.rewardAmount}</span>
                    {done ? (
                      <span className="rounded-full bg-gray-100 px-4 py-1.5 text-xs text-gray-500 font-medium">✓ Completed</span>
                    ) : (
                      <button
                        onClick={() => completeTask(task.id)}
                        disabled={completing === task.id}
                        className="rounded-full bg-[#1a3c2e] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2d6a4f] transition disabled:opacity-50"
                      >
                        {completing === task.id ? "…" : "Complete"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* completed tasks section */}
        {completed.length > 0 && (
          <div className="mt-8">
            <h3 className="text-sm font-semibold text-gray-500 mb-3">Completed Tasks</h3>
            <div className="space-y-2">
              {completed.map((t, i) => (
                <div key={t.id} className="rounded-xl border border-gray-100 bg-white px-4 py-3 flex items-center gap-3">
                  <span className="text-green-600">✅</span>
                  <span className="text-sm text-gray-600">{t.title || `Task completed`}</span>
                  {t.rewardAmount && <span className="ml-auto text-xs font-semibold text-green-700">+ETB {t.rewardAmount}</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
