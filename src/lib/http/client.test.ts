import { describe, expect, it } from "vitest";
import {
  LOCAL_API_BASE_URL,
  PRODUCTION_API_BASE_URL,
  SAME_ORIGIN_API_PROXY_PATH,
  resolveDefaultApiBaseUrl,
  resolveRuntimeApiBaseUrl,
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

describe("resolveRuntimeApiBaseUrl", () => {
  it("usa el proxy same-origin /api/v0 cuando el navegador está en distinto origen que la API", () => {
    expect(
      resolveRuntimeApiBaseUrl({
        nodeEnv: "production",
        browserOrigin: "https://virtual-front.vercel.app",
      }),
    ).toBe(SAME_ORIGIN_API_PROXY_PATH);

    expect(
      resolveRuntimeApiBaseUrl({
        nodeEnv: "development",
        apiBaseUrl: "http://localhost:3000/api/v0",
        browserOrigin: "http://localhost:3001",
      }),
    ).toBe(SAME_ORIGIN_API_PROXY_PATH);
  });

  it("mantiene la URL directa en SSR, tests, mismo origen o cuando disableProxy=true", () => {
    expect(
      resolveRuntimeApiBaseUrl({
        nodeEnv: "production",
        browserOrigin: null,
      }),
    ).toBe(PRODUCTION_API_BASE_URL);

    expect(
      resolveRuntimeApiBaseUrl({
        nodeEnv: "test",
        browserOrigin: "http://localhost:3001",
      }),
    ).toBe(LOCAL_API_BASE_URL);

    expect(
      resolveRuntimeApiBaseUrl({
        nodeEnv: "production",
        browserOrigin: "https://virtual-front.vercel.app",
        disableProxy: true,
      }),
    ).toBe(PRODUCTION_API_BASE_URL);
  });
});
