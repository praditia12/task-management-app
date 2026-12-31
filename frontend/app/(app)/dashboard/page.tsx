"use client";

import {
  ArrowUpRight,
  CheckCircle2,
  CircleDashed,
  Clock3,
  ListTodo,
  RotateCw,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { StatusBadge } from "@/components/ui/status-badge";
import { taskService } from "@/services/task.service";
import type { Task } from "@/types";
import { getApiErrorMessage } from "@/utils/api-error";

interface DashboardData {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  recentTasks: Task[];
}

const stats: {
  key: keyof Pick<DashboardData, "total" | "todo" | "inProgress" | "done">;
  label: string;
  icon: typeof ListTodo;
  color: string;
}[] = [
  {
    key: "total",
    label: "Total tasks",
    icon: ListTodo,
    color: "bg-blue-50 text-blue-700",
  },
  {
    key: "todo",
    label: "To do",
    icon: CircleDashed,
    color: "bg-slate-100 text-slate-700",
  },
  {
    key: "inProgress",
    label: "In progress",
    icon: Clock3,
    color: "bg-amber-50 text-amber-700",
  },
  {
    key: "done",
    label: "Done",
    icon: CheckCircle2,
    color: "bg-emerald-50 text-emerald-700",
  },
];

export default function DashboardPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthLoading || !user) {
      return;
    }

    let active = true;

    async function loadDashboard() {
      setIsLoading(true);
      setError("");
      try {
        const [firstPage, todo, inProgress, done] = await Promise.all([
          taskService.list({ page: 1, limit: 100 }),
          taskService.list({ status: "todo", page: 1, limit: 1 }),
          taskService.list({ status: "in_progress", page: 1, limit: 1 }),
          taskService.list({ status: "done", page: 1, limit: 1 }),
        ]);
        let latestPage = firstPage;
        if (firstPage.total > firstPage.limit) {
          latestPage = await taskService.list({
            page: Math.ceil(firstPage.total / firstPage.limit),
            limit: firstPage.limit,
          });
        }
        if (active) {
          setData({
            total: firstPage.total,
            todo: todo.total,
            inProgress: inProgress.total,
            done: done.total,
            recentTasks: [...latestPage.items].reverse().slice(0, 5),
          });
        }
      } catch (loadError) {
        if (active) {
          setError(getApiErrorMessage(loadError));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, [isAuthLoading, user]);

  if (isAuthLoading || !user) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
          Loading your workspace...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-teal-700">Overview</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            A clear view of what needs your attention.
          </p>
        </div>
        <Link
          href="/tasks"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800"
        >
          View tasks
          <ArrowUpRight size={17} />
        </Link>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            aria-label="Retry loading dashboard"
            className="rounded-lg p-2 hover:bg-red-100"
          >
            <RotateCw size={16} />
          </button>
        </div>
      )}

      <section
        aria-label="Task summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map(({ key, label, icon: Icon, color }) => (
          <Link
            key={key}
            href="/tasks"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-teal-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">{label}</span>
              <span className={`grid h-9 w-9 place-items-center rounded-xl ${color}`}>
                <Icon size={18} />
              </span>
            </div>
            <div className="mt-5 text-3xl font-bold tracking-tight text-slate-950">
              {isLoading ? (
                <span className="inline-block h-9 w-12 animate-pulse rounded-lg bg-slate-100" />
              ) : (
                data?.[key] ?? 0
              )}
            </div>
            <p className="mt-1 text-xs text-slate-400">From your task list</p>
          </Link>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-semibold text-slate-900">Recent tasks</h2>
            <p className="mt-1 text-xs text-slate-500">
              Your latest work from the task list.
            </p>
          </div>
          <Link
            href="/tasks"
            className="text-sm font-semibold text-teal-700 hover:text-teal-900"
          >
            See all
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : data?.recentTasks.length ? (
          <ul className="divide-y divide-slate-100">
            {data.recentTasks.map((task) => (
              <li
                key={task.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {task.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {task.assignee.name} · Due{" "}
                    {new Date(`${task.deadline}T00:00:00`).toLocaleDateString(
                      "en",
                      { month: "short", day: "numeric", year: "numeric" },
                    )}
                  </p>
                </div>
                <StatusBadge status={task.status} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-6 py-12 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
              <ListTodo size={22} />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-slate-900">
              No tasks yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Create a task to get your workspace moving.
            </p>
            <Link
              href="/tasks"
              className="mt-4 inline-flex text-sm font-semibold text-teal-700 hover:text-teal-900"
            >
              Open task management
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
