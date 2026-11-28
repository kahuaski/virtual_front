import { http } from "@/lib/http/client";
import type {
  CreateUserInput,
  ListUsersParams,
  Paginated,
  User,
} from "@/types/api";

export const usersService = {
  list(params: ListUsersParams = {}): Promise<Paginated<User>> {
    return http.get<Paginated<User>>("/users", { params });
  },

  create(input: CreateUserInput): Promise<User> {
    return http.post<User>("/users", { body: input });
  },
};
