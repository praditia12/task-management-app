"use client";

import {
  ChevronLeft,
  ChevronRight,
  ListFilter,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import { taskService } from "@/services/task.service";
import { userService } from "@/services/user.service";
import type {
  Task,
  TaskFilters,
  TaskInput,
  TaskListResponse,
  TaskStatus,
  User,
} from "@/types";
import { getApiErrorMessage } from "@/utils/api-error";

const pageSize = 10;
const taskStatuses: { value: TaskStatus; label: string }[] = [
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
];

export default function TasksPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [response, setResponse] = useState<TaskListResponse | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [usersError, setUsersError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TaskStatus>("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const taskRequestVersion = useRef(0);

  const filters = useMemo<TaskFilters>(
    () => ({
      page,
      limit: pageSize,
      ...(statusFilter === "all" ? {} : { status: statusFilter }),
      ...(assigneeFilter === "all"
        ? {}
        : { assignee_id: Number(assigneeFilter) }),
      ...(search.trim() ? { search: search.trim() } : {}),
    }),
    [assigneeFilter, page, search, statusFilter],
  );

  const loadTasks = useCallback(async () => {
    const requestVersion = ++taskRequestVersion.current;
    setIsLoading(true);
    setError("");
    try {
      const nextResponse = await taskService.list(filters);
      if (requestVersion === taskRequestVersion.current) {
        setResponse(nextResponse);
      }
    } catch (loadError) {
      if (requestVersion === taskRequestVersion.current) {
        setError(getApiErrorMessage(loadError));
      }
    } finally {
      if (requestVersion === taskRequestVersion.current) {
        setIsLoading(false);
      }
    }
  }, [filters]);

  useEffect(() => {
    if (isAuthLoading || !user) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadTasks();
    }, search ? 250 : 0);
    return () => {
      window.clearTimeout(timer);
      taskRequestVersion.current += 1;
    };
  }, [isAuthLoading, loadTasks, search, user]);

  useEffect(() => {
    if (isAuthLoading || !user) {
      return;
    }

    let active = true;
    userService
      .list()
      .then((result) => {
        if (active) {
          setUsers(result);
        }
      })
      .catch((loadError) => {
        if (active) {
          setUsersError(getApiErrorMessage(loadError));
        }
      });
    return () => {
      active = false;
    };
  }, [isAuthLoading, user]);

  async function saveTask(payload: TaskInput) {
    const result = editingTask
      ? await taskService.update(editingTask.id, payload)
      : await taskService.create(payload);
    setNotice(result.message);
    setError("");
    setIsCreating(false);
    setEditingTask(null);
    await loadTasks();
  }

  async function updateStatus(task: Task, nextStatus: TaskStatus) {
    try {
      const result = await taskService.updateStatus(task.id, nextStatus);
      setNotice(result.message);
      setError("");
      await loadTasks();
    } catch (updateError) {
      setError(getApiErrorMessage(updateError));
    }
  }

  async function deleteTask(task: Task) {
    const confirmed = window.confirm(`Delete "${task.title}"? This cannot be undone.`);
    if (!confirmed) {
      return;
    }
    try {
      await taskService.delete(task.id);
      setNotice("Task deleted successfully");
      setError("");
      if (response?.items.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await loadTasks();
      }
    } catch (deleteError) {
      setError(getApiErrorMessage(deleteError));
    }
  }

  function changeFilters(
    update: () => void,
  ) {
    setPage(1);
    update();
  }

  const tasks = response?.items ?? [];
  const totalPages = response?.total_pages ?? 0;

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
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-teal-700">Workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            Tasks
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Organize work, set ownership, and track progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setIsCreating(true);
          }}
          disabled={users.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus size={18} />
          New task
        </button>
      </section>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {notice}
          <button
            type="button"
            onClick={() => setNotice("")}
            className="ml-3 font-semibold hover:text-emerald-950"
            aria-label="Dismiss success message"
          >
            Dismiss
          </button>
        </div>
      )}
      {(error || usersError) && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error || usersError}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
          <ListFilter size={17} className="text-slate-400" />
          Search and filters
        </div>
        <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_190px_220px]">
          <label className="relative block">
            <span className="sr-only">Search task titles</span>
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) =>
                changeFilters(() => setSearch(event.target.value))
              }
              placeholder="Search task titles..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            />
          </label>
          <label>
            <span className="sr-only">Filter by status</span>
            <select
              value={statusFilter}
              onChange={(event) =>
                changeFilters(() =>
                  setStatusFilter(event.target.value as "all" | TaskStatus),
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            >
              <option value="all">All statuses</option>
              {taskStatuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by assignee</span>
            <select
              value={assigneeFilter}
              onChange={(event) =>
                changeFilters(() => setAssigneeFilter(event.target.value))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            >
              <option value="all">All assignees</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-semibold text-slate-900">All tasks</h2>
            <p className="mt-1 text-xs text-slate-500">
              {response ? `${response.total} task${response.total === 1 ? "" : "s"}` : "Loading tasks"}
            </p>
          </div>
          {isLoading && (
            <LoaderCircle size={18} className="animate-spin text-teal-700" />
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-190 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3 sm:px-6">Task</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Assignee</th>
                <th scope="col" className="px-4 py-3">Deadline</th>
                <th scope="col" className="px-5 py-3 text-right sm:px-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tasks.map((task) => (
                <tr key={task.id} className="hover:bg-slate-50/70">
                  <td className="max-w-xs px-5 py-4 sm:px-6">
                    <p className="truncate font-semibold text-slate-900">
                      {task.title}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {task.description || "No description"}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <label className="sr-only" htmlFor={`status-${task.id}`}>
                      Update status for {task.title}
                    </label>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={task.status} />
                      <select
                        id={`status-${task.id}`}
                        value=""
                        onChange={(event) =>
                          void updateStatus(task, event.target.value as TaskStatus)
                        }
                        aria-label={`Change status for ${task.title}`}
                        className="max-w-24 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 outline-none focus:border-teal-600"
                      >
                        <option value="" disabled>
                          Change
                        </option>
                        {taskStatuses.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-slate-700">
                    <span className="inline-flex max-w-40 truncate rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium">
                      {task.assignee.name}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                    {new Date(`${task.deadline}T00:00:00`).toLocaleDateString(
                      "en",
                      { month: "short", day: "numeric", year: "numeric" },
                    )}
                  </td>
                  <td className="px-5 py-4 sm:px-6">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreating(false);
                          setEditingTask(task);
                        }}
                        aria-label={`Edit ${task.title}`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-teal-50 hover:text-teal-800"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteTask(task)}
                        aria-label={`Delete ${task.title}`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!isLoading && tasks.length === 0 && (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-900">
              {search || statusFilter !== "all" || assigneeFilter !== "all"
                ? "No tasks match these filters"
                : "Your task list is empty"}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {search || statusFilter !== "all" || assigneeFilter !== "all"
                ? "Try changing the search or filters."
                : "Create a task to get started."}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-xs text-slate-500">
            {response && response.total > 0
              ? `Page ${response.page} of ${response.total_pages}`
              : "No results"}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || isLoading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={!response || page >= totalPages || isLoading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {usersError && users.length === 0 && (
        <p className="text-xs text-slate-500">
          Assignee choices are unavailable until the user list can be loaded.
        </p>
      )}

      {(isCreating || editingTask) && (
        <TaskDialog
          task={editingTask}
          users={users}
          onClose={() => {
            setIsCreating(false);
            setEditingTask(null);
          }}
          onSave={saveTask}
        />
      )}
    </div>
  );
}
