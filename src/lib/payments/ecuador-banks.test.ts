import { describe, expect, it } from "vitest";
import {
  FALLBACK_ECUADOR_BANKS,
  findEcuadorBank,
  resolveBankIconFullUrl,
} from "@/lib/payments/ecuador-banks";

describe("ecuador-banks", () => {
  it("resuelve bancos por código o nombre parcial con acentos", () => {
    expect(findEcuadorBank(FALLBACK_ECUADOR_BANKS, "PRODUBANCO").code).toBe(
      "PRODUBANCO",
    );
    expect(
      findEcuadorBank(FALLBACK_ECUADOR_BANKS, "Banco del Pacífico").code,
    ).toBe("PACIFICO");
    expect(findEcuadorBank(FALLBACK_ECUADOR_BANKS, "De Una QR").code).toBe(
      "DEUNA",
    );
    expect(
      findEcuadorBank(FALLBACK_ECUADOR_BANKS, "Cooperativa Desconocida").code,
    ).toBe("OTRO");
  });

  it("resuelve URLs relativas de iconos SVG contra el origen de la API", () => {
    expect(
      resolveBankIconFullUrl(
        "/api/v0/storefront/banks/PICHINCHA/icon.svg",
        "https://api.example.com/api/v0",
      ),
    ).toBe(
      "https://api.example.com/api/v0/storefront/banks/PICHINCHA/icon.svg",
    );

    expect(
      resolveBankIconFullUrl(
        "/api/v0/storefront/banks/DEUNA/icon.svg",
        "http://localhost:3000/api/v0",
      ),
    ).toBe("http://localhost:3000/api/v0/storefront/banks/DEUNA/icon.svg");
  });
});
