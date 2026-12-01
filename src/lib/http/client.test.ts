import { describe, expect, it } from "vitest";
import {
  LOCAL_API_BASE_URL,
  PRODUCTION_API_BASE_URL,
  resolveDefaultApiBaseUrl,
} from "./client";

describe("resolveDefaultApiBaseUrl", () => {
  it("usa la URL local en desarrollo y pruebas cuando no hay variable explícita", () => {
    expect(resolveDefaultApiBaseUrl({ nodeEnv: "development" })).toBe(
      LOCAL_API_BASE_URL,
    );
    expect(resolveDefaultApiBaseUrl({ nodeEnv: "test" })).toBe(
      LOCAL_API_BASE_URL,
    );
    expect(resolveDefaultApiBaseUrl({ nodeEnv: undefined })).toBe(
      LOCAL_API_BASE_URL,
    );
  });

  it("usa la URL de producción cuando NODE_ENV es production", () => {
    expect(resolveDefaultApiBaseUrl({ nodeEnv: "production" })).toBe(
      PRODUCTION_API_BASE_URL,
    );
  });

  it("prioriza NEXT_PUBLIC_API_BASE_URL si está definida y quita barras finales", () => {
    expect(
      resolveDefaultApiBaseUrl({
        apiBaseUrl: "https://custom.api.example.com/api/v0///",
        nodeEnv: "production",
      }),
    ).toBe("https://custom.api.example.com/api/v0");

    expect(
      resolveDefaultApiBaseUrl({
        apiBaseUrl: "   ",
        nodeEnv: "production",
      }),
    ).toBe(PRODUCTION_API_BASE_URL);
  });
});
