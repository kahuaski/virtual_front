import { getApiBaseUrl } from "@/lib/http/client";
import type { EcuadorBankCode, EcuadorBankInfo } from "@/types/api";

export const FALLBACK_ECUADOR_BANKS: readonly EcuadorBankInfo[] = [
  {
    code: "PICHINCHA",
    name: "Banco Pichincha",
    shortName: "BP",
    brandColor: "#FFDD00",
    accentColor: "#0A1F44",
    textColor: "#0A1F44",
    iconUrl: "/api/v0/storefront/banks/PICHINCHA/icon.svg",
  },
  {
    code: "PRODUBANCO",
    name: "Produbanco",
    shortName: "PB",
    brandColor: "#006847",
    accentColor: "#00A859",
    textColor: "#FFFFFF",
    iconUrl: "/api/v0/storefront/banks/PRODUBANCO/icon.svg",
  },
  {
    code: "PACIFICO",
    name: "Banco del Pacífico",
    shortName: "BP",
    brandColor: "#0055A5",
    accentColor: "#00AEEF",
    textColor: "#FFFFFF",
    iconUrl: "/api/v0/storefront/banks/PACIFICO/icon.svg",
  },
  {
    code: "AUSTRO",
    name: "Banco del Austro",
    shortName: "BA",
    brandColor: "#C8102E",
    accentColor: "#8B0B20",
    textColor: "#FFFFFF",
    iconUrl: "/api/v0/storefront/banks/AUSTRO/icon.svg",
  },
  {
    code: "INTERNACIONAL",
    name: "Banco Internacional",
    shortName: "BI",
    brandColor: "#E87722",
    accentColor: "#1E293B",
    textColor: "#FFFFFF",
    iconUrl: "/api/v0/storefront/banks/INTERNACIONAL/icon.svg",
  },
  {
    code: "GUAYAQUIL",
    name: "Banco Guayaquil",
    shortName: "BG",
    brandColor: "#D2006E",
    accentColor: "#990051",
    textColor: "#FFFFFF",
    iconUrl: "/api/v0/storefront/banks/GUAYAQUIL/icon.svg",
  },
  {
    code: "DEUNA",
    name: "Deuna!",
    shortName: "D!",
    brandColor: "#5C2D91",
    accentColor: "#00E5A0",
    textColor: "#FFFFFF",
    iconUrl: "/api/v0/storefront/banks/DEUNA/icon.svg",
  },
  {
    code: "OTRO",
    name: "Otro Banco",
    shortName: "BK",
    brandColor: "#334155",
    accentColor: "#64748B",
    textColor: "#FFFFFF",
    iconUrl: "/api/v0/storefront/banks/OTRO/icon.svg",
  },
] as const;

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .trim();
}

export function findEcuadorBank(
  banks: readonly EcuadorBankInfo[],
  codeOrName?: string | null,
): EcuadorBankInfo {
  const catalog = banks.length > 0 ? banks : FALLBACK_ECUADOR_BANKS;
  const fallback =
    catalog.find((bank) => bank.code === "OTRO") ??
    FALLBACK_ECUADOR_BANKS[FALLBACK_ECUADOR_BANKS.length - 1];

  if (!codeOrName) {
    return fallback;
  }

  const normalized = normalizeText(codeOrName);
  if (!normalized) {
    return fallback;
  }

  const exact = catalog.find((bank) => bank.code === normalized);
  if (exact) {
    return exact;
  }

  const keywordMap: Array<[string[], EcuadorBankCode]> = [
    [["PICHINCHA"], "PICHINCHA"],
    [["PRODUBANCO", "PRODU"], "PRODUBANCO"],
    [["PACIFICO"], "PACIFICO"],
    [["AUSTRO"], "AUSTRO"],
    [["INTERNACIONAL"], "INTERNACIONAL"],
    [["GUAYAQUIL"], "GUAYAQUIL"],
    [["DEUNA", "DE UNA"], "DEUNA"],
  ];

  for (const [keywords, code] of keywordMap) {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return catalog.find((bank) => bank.code === code) ?? fallback;
    }
  }

  return fallback;
}

export function resolveBankIconFullUrl(
  iconUrl: string | null | undefined,
  apiBaseUrl: string = getApiBaseUrl(),
): string {
  const fallbackPath = "/api/v0/storefront/banks/OTRO/icon.svg";
  const target = iconUrl?.trim() || fallbackPath;

  try {
    return new URL(target, apiBaseUrl).toString();
  } catch {
    return target;
  }
}
