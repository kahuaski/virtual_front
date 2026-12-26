import { describe, expect, it } from "vitest";
import { extractPaymentEvidenceReceipt } from "./receipt-evidence";

describe("extractPaymentEvidenceReceipt", () => {
  it("prioriza receiptUrl directo cuando está presente y es seguro", () => {
    const result = extractPaymentEvidenceReceipt({
      receiptUrl: "https://cdn.example.com/proofs/comprobante-1.jpg",
      subject: "Comprobante orden ORD-1 | https://other.example.com/old.png",
    });

    expect(result.url).toBe("https://cdn.example.com/proofs/comprobante-1.jpg");
    expect(result.isPdf).toBe(false);
    expect(result.cleanSubject).toBe("Comprobante orden ORD-1");
  });

  it("extrae la URL del comprobante embebida en subject por el backend", () => {
    const result = extractPaymentEvidenceReceipt({
      subject:
        "Comprobante orden ORD-2026-0001 [Banco Pichincha] | https://r2.example.com/uploads/proof-123.webp | Transferencia inmediata",
    });

    expect(result.url).toBe("https://r2.example.com/uploads/proof-123.webp");
    expect(result.isPdf).toBe(false);
    expect(result.cleanSubject).toBe(
      "Comprobante orden ORD-2026-0001 [Banco Pichincha] · Transferencia inmediata",
    );
  });

  it("detecta comprobantes PDF e ignora esquemas inseguros", () => {
    const pdf = extractPaymentEvidenceReceipt({
      subject: "Comprobante | https://r2.example.com/docs/recibo.pdf",
    });
    expect(pdf.url).toBe("https://r2.example.com/docs/recibo.pdf");
    expect(pdf.isPdf).toBe(true);

    const unsafe = extractPaymentEvidenceReceipt({
      receiptUrl: "javascript:alert(1)",
      subject: "Transferencia sin adjunto",
    });
    expect(unsafe.url).toBeNull();
    expect(unsafe.cleanSubject).toBe("Transferencia sin adjunto");
  });
});
