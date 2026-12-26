import type { PaymentEvidence } from "@/types/api";

export interface ExtractedReceiptEvidence {
  url: string | null;
  isPdf: boolean;
  cleanSubject: string;
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function isPdfUrl(url: string): boolean {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    return pathname.endsWith(".pdf");
  } catch {
    return url.toLowerCase().includes(".pdf");
  }
}

const HTTP_URL_REGEX = /https?:\/\/[^\s|]+/i;

export function extractPaymentEvidenceReceipt(
  evidence: Pick<PaymentEvidence, "receiptUrl" | "subject">,
): ExtractedReceiptEvidence {
  const directUrl = evidence.receiptUrl?.trim() || null;
  const safeDirectUrl = directUrl && isSafeHttpUrl(directUrl) ? directUrl : null;

  const rawSubject = evidence.subject?.trim() ?? "";
  const segments = rawSubject
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);

  let extractedUrl: string | null = safeDirectUrl;
  const keptSegments: string[] = [];

  for (const segment of segments) {
    if (isSafeHttpUrl(segment)) {
      if (!extractedUrl) {
        extractedUrl = segment;
      }
      continue;
    }

    const match = segment.match(HTTP_URL_REGEX);
    if (match && isSafeHttpUrl(match[0])) {
      if (!extractedUrl) {
        extractedUrl = match[0];
      }
      const cleaned = segment.replace(match[0], "").trim();
      if (cleaned) {
        keptSegments.push(cleaned);
      }
      continue;
    }

    keptSegments.push(segment);
  }

  return {
    url: extractedUrl,
    isPdf: extractedUrl ? isPdfUrl(extractedUrl) : false,
    cleanSubject: keptSegments.join(" · ") || rawSubject,
  };
}
