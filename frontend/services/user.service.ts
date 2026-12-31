import api from "@/services/api";
import type { User } from "@/types";

export const userService = {
  async list(): Promise<User[]> {
    const response = await api.get<User[]>("/users");
    return response.data;
  },
};
