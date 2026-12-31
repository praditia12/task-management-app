"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import type { Task, TaskInput, TaskStatus, User } from "@/types";
import { getApiErrorMessage } from "@/utils/api-error";

const taskSchema = z.object({
  title: z.string().trim().min(1, "Enter a task title.").max(200),
  description: z.string(),
  status: z.enum(["todo", "in_progress", "done"]),
  deadline: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid deadline."),
  assignee_id: z.number().int().positive("Select an assignee."),
});

type TaskFormValues = z.infer<typeof taskSchema>;

const statusOptions: { value: TaskStatus; label: string }[] = [
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
];

interface TaskDialogProps {
  task: Task | null;
  users: User[];
  onClose: () => void;
  onSave: (payload: TaskInput) => Promise<void>;
}

export function TaskDialog({ task, users, onClose, onSave }: TaskDialogProps) {
  const [requestError, setRequestError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      status: task?.status ?? "todo",
      deadline: task?.deadline ?? "",
      assignee_id: task?.assignee.id ?? users[0]?.id ?? 0,
    },
  });

  async function submit(values: TaskFormValues) {
    setRequestError("");
    try {
      await onSave({
        ...values,
        description: values.description.trim() || null,
      });
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-5"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-dialog-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Task details
            </p>
            <h2
              id="task-dialog-title"
              className="mt-1 text-xl font-bold text-slate-950"
            >
              {task ? "Edit task" : "Create a task"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add the details your team needs to get started.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close task form"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit(submit)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="task-title"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Title
            </label>
            <input
              id="task-title"
              {...register("title")}
              maxLength={200}
              aria-invalid={Boolean(errors.title)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              placeholder="What needs to be done?"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Description <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="task-description"
              {...register("description")}
              rows={3}
              className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              placeholder="Add helpful context..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-status"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Status
              </label>
              <select
                id="task-status"
                {...register("status")}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-deadline"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Deadline
              </label>
              <input
                id="task-deadline"
                type="date"
                {...register("deadline")}
                aria-invalid={Boolean(errors.deadline)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
              {errors.deadline && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.deadline.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="task-assignee"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Assignee
            </label>
            <select
              id="task-assignee"
              {...register("assignee_id", { valueAsNumber: true })}
              aria-invalid={Boolean(errors.assignee_id)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            >
              <option value={0} disabled>
                Select an assignee
              </option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
            {errors.assignee_id && (
              <p className="mt-1 text-xs text-red-600">
                {errors.assignee_id.message}
              </p>
            )}
          </div>

          {requestError && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
            >
              {requestError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || users.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <LoaderCircle size={16} className="animate-spin" />}
              {task ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
