import { http } from "@/lib/http/client";
import type {
  CreateUserInput,
  ListUsersParams,
  Paginated,
  User,
} from "@/types/api";

export const usersService = {
  list(
    params: ListUsersParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<User>> {
    return http.get<Paginated<User>>("/users", { params, signal });
  },

  create(input: CreateUserInput): Promise<User> {
    const body: CreateUserInput = {
      email: input.email.trim().toLowerCase(),
      password: input.password,
      tenantId: input.tenantId,
      role: input.role,
      ...(input.roleId ? { roleId: input.roleId } : {}),
    };

    return http.post<User>("/users", {
      body,
      headers: input.tenantId ? { "x-tenant-id": input.tenantId } : undefined,
    });
  },
};
