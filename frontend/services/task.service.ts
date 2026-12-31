import api from "@/services/api";
import type {
  TaskFilters,
  TaskInput,
  TaskListResponse,
  TaskMutationResponse,
  TaskStatus,
} from "@/types";

export const taskService = {
  async list(filters: TaskFilters = {}): Promise<TaskListResponse> {
    const response = await api.get<TaskListResponse>("/tasks", {
      params: filters,
    });
    return response.data;
  },

  async get(taskId: number): Promise<TaskMutationResponse["data"]> {
    const response = await api.get<TaskMutationResponse["data"]>(
      `/tasks/${taskId}`,
    );
    return response.data;
  },

  async create(payload: TaskInput): Promise<TaskMutationResponse> {
    const response = await api.post<TaskMutationResponse>("/tasks", payload);
    return response.data;
  },

  async update(
    taskId: number,
    payload: TaskInput,
  ): Promise<TaskMutationResponse> {
    const response = await api.put<TaskMutationResponse>(
      `/tasks/${taskId}`,
      payload,
    );
    return response.data;
  },

  async updateStatus(
    taskId: number,
    status: TaskStatus,
  ): Promise<TaskMutationResponse> {
    const response = await api.patch<TaskMutationResponse>(
      `/tasks/${taskId}/status`,
      { status },
    );
    return response.data;
  },

  async delete(taskId: number): Promise<void> {
    await api.delete(`/tasks/${taskId}`);
  },
};
