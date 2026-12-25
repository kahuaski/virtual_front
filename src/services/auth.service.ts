import { http } from "@/lib/http/client";
import type { AuthTokenResponse, AuthUser, SignInInput } from "@/types/api";

export const authService = {
  signIn(input: SignInInput): Promise<AuthTokenResponse> {
    return http.post<AuthTokenResponse>("/auth/sign-in", {
      body: input,
      skipAuth: true,
      skipRefresh: true,
    });
  },

  refresh(): Promise<AuthTokenResponse> {
    return http.post<AuthTokenResponse>("/auth/refresh", {
      skipAuth: true,
      skipRefresh: true,
      silent: true,
    });
  },

  revoke(): Promise<void> {
    return http.post<void>("/auth/revoke", {
      skipAuth: true,
      skipRefresh: true,
      silent: true,
    });
  },

  me(): Promise<AuthUser> {
    return http.get<AuthUser>("/auth/me");
  },
};
