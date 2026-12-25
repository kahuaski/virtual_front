import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuditWorkspace } from "@/components/organisms/audit/audit-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { auditService } from "@/services/audit.service";
import { createAuthValue } from "@/test/factories";

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("@/services/audit.service", () => ({
  auditService: {
    list: vi.fn(),
    summary: vi.fn(),
  },
}));
vi.mock("@/services/tenants.service", () => ({
  tenantsService: { list: vi.fn() },
}));

describe("AuditWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(
      createAuthValue({ permissions: ["reports:read"] }),
    );
    vi.mocked(auditService.list).mockResolvedValue({
      items: [
        {
          id: "log-1",
          tenantId: "t1",
          userId: "u1",
          email: "admin@merkec.com",
          userRole: "TENANT_ADMIN",
          action: "LOGIN_FAILED",
          channel: "ADMIN_WEB",
          success: false,
          failureReason: "Credenciales inválidas",
          httpMethod: "POST",
          path: "/api/v0/auth/sign-in",
          statusCode: 401,
          resource: "auth",
          resourceId: null,
          ipAddress: "181.39.10.22",
          country: "EC",
          region: "Pichincha",
          city: "Quito",
          latitude: null,
          longitude: null,
          locationSource: "CLOUDFLARE",
          userAgent: null,
          deviceType: "desktop",
          browser: "Chrome",
          os: "Windows",
          origin: "https://virtual-front.vercel.app",
          metadata: null,
          createdAt: "2026-12-25T15:00:00.000Z",
        },
      ],
      page: 1,
      limit: 20,
      total: 1,
    });
    vi.mocked(auditService.summary).mockResolvedValue({
      days: 30,
      totalEvents: 42,
      loginSuccessCount: 38,
      loginFailedCount: 4,
      byChannel: [{ channel: "ADMIN_WEB", count: 42 }],
      byAction: [{ action: "LOGIN_SUCCESS", count: 38 }],
      topLocations: [{ country: "EC", city: "Quito", count: 40 }],
    });
  });

  it("muestra KPIs de resumen, ubicaciones, registros y permite filtrar por resultado", async () => {
    render(<AuditWorkspace />);

    expect(await screen.findByText("admin@merkec.com")).toBeInTheDocument();
    expect(screen.getByText("Credenciales inválidas")).toBeInTheDocument();
    expect(screen.getByText("Quito, EC (40)")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Filtrar por resultado"), {
      target: { value: "false" },
    });

    await waitFor(() => {
      expect(auditService.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ success: false, page: 1 }),
        expect.any(AbortSignal),
      );
    });
  });
});
