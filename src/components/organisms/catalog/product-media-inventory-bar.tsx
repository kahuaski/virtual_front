"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  CheckCircleIcon,
  ImageIcon,
  PackageIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { inventoryService } from "@/services/inventory.service";
import type { Product } from "@/types/api";

const MONEY_REGEX = /^\d+(\.\d{1,2})?$/;

interface ProductMediaInventoryBarProps {
  product: Product;
  effectiveTenantId?: string;
  canWriteCatalog: boolean;
  onInventorySaved: () => void;
}

export function ProductMediaInventoryBar({
  product,
  effectiveTenantId,
  canWriteCatalog,
  onInventorySaved,
}: ProductMediaInventoryBarProps) {
  const [unitPriceAmount, setUnitPriceAmount] = useState(
    product.inventory?.unitPriceAmount ?? "",
  );
  const [currency, setCurrency] = useState(
    product.inventory?.currency ?? "USD",
  );
  const [stock, setStock] = useState(String(product.inventory?.stock ?? 0));
  const [minStock, setMinStock] = useState(
    String(product.inventory?.minStock ?? 0),
  );
  const [savingInventory, setSavingInventory] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    alt: string;
  } | null>(null);

  useEffect(() => {
    if (!lightboxImage) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxImage(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxImage]);

  const sortedImages = [...(product.images ?? [])].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  );

  const handleSaveBaseInventory = async () => {
    const trimmedPrice = unitPriceAmount.trim();
    const normalizedCurrency = currency.trim().toUpperCase() || "USD";
    const parsedStock = Number(stock);
    const parsedMinStock = Number(minStock);
    const errors: string[] = [];

    if (!MONEY_REGEX.test(trimmedPrice) || Number(trimmedPrice) <= 0) {
      errors.push("Ingresa un precio base válido mayor a 0 (ej. 29.90).");
    }
    if (!/^[A-Z]{3}$/.test(normalizedCurrency)) {
      errors.push("La divisa debe tener 3 letras (ej. USD).");
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      errors.push("El stock debe ser un número entero mayor o igual a 0.");
    }
    if (!Number.isInteger(parsedMinStock) || parsedMinStock < 0) {
      errors.push("El stock mínimo debe ser un entero mayor o igual a 0.");
    }

    if (errors.length > 0) {
      showGlobalValidationAlert(errors);
      return;
    }

    setSavingInventory(true);
    try {
      if (product.inventory) {
        await inventoryService.update(product.id, {
          tenantId: effectiveTenantId,
          unitPriceAmount: trimmedPrice,
          currency: normalizedCurrency,
          stock: parsedStock,
          minStock: parsedMinStock,
        });
      } else {
        await inventoryService.create(product.id, {
          tenantId: effectiveTenantId,
          unitPriceAmount: trimmedPrice,
          currency: normalizedCurrency,
          stock: parsedStock,
          minStock: parsedMinStock,
        });
      }
      showGlobalSuccess(
        "Precio y stock base actualizados correctamente.",
        "Inventario actualizado",
      );
      onInventorySaved();
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setSavingInventory(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <Card
        padding="md"
        className={
          product.kind === "STOCK"
            ? "space-y-3 lg:col-span-6"
            : "space-y-3 lg:col-span-12"
        }
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-primary-strong" />
            <h2 className="font-display text-xl text-foreground">
              Galería del producto
            </h2>
          </div>
          <Badge variant="neutral" size="sm">
            {sortedImages.length} foto(s)
          </Badge>
        </div>

        {sortedImages.length === 0 ? (
          <p className="rounded-ui border border-dashed border-line bg-background/40 p-3 text-xs text-muted">
            Este producto no tiene imágenes cargadas.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {sortedImages.map((image, index) => {
              const alt = image.altText || `${product.name} #${index + 1}`;
              return (
                <button
                  key={image.id ?? `${image.url}-${index}`}
                  type="button"
                  onClick={() => setLightboxImage({ url: image.url, alt })}
                  className="group relative aspect-square overflow-hidden rounded-ui border border-line bg-background/50 transition-colors hover:border-primary-line"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.url}
                    alt={alt}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                  {index === 0 ? (
                    <span className="absolute top-1.5 left-1.5 rounded-sm bg-foreground/80 px-1.5 py-0.5 text-[10px] font-semibold text-ink-foreground">
                      Principal
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {product.kind === "STOCK" ? (
        <Card padding="md" className="space-y-3.5 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PackageIcon className="h-4 w-4 text-primary-strong" />
              <h2 className="font-display text-xl text-foreground">
                Precio e inventario base
              </h2>
            </div>
            <Badge
              variant={product.inventory ? "success" : "accent"}
              size="sm"
            >
              {product.inventory ? "Configurado" : "Sin inventario"}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-2">
              <Label htmlFor="quick-inv-price">Precio unitario</Label>
              <Input
                id="quick-inv-price"
                inputMode="decimal"
                placeholder="29.90"
                disabled={!canWriteCatalog}
                value={unitPriceAmount}
                onChange={(event) => setUnitPriceAmount(event.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="quick-inv-currency">Divisa</Label>
              <Input
                id="quick-inv-currency"
                maxLength={3}
                disabled={!canWriteCatalog}
                value={currency}
                onChange={(event) =>
                  setCurrency(event.target.value.toUpperCase())
                }
                className="mt-1 font-mono"
              />
            </div>
            <div>
              <Label htmlFor="quick-inv-stock">Stock</Label>
              <Input
                id="quick-inv-stock"
                inputMode="numeric"
                disabled={!canWriteCatalog}
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                className="mt-1"
              />
            </div>
            <div className="col-span-2 sm:col-span-2">
              <Label htmlFor="quick-inv-min-stock">Stock mínimo alerta</Label>
              <Input
                id="quick-inv-min-stock"
                inputMode="numeric"
                disabled={!canWriteCatalog}
                value={minStock}
                onChange={(event) => setMinStock(event.target.value)}
                className="mt-1"
              />
            </div>
            {canWriteCatalog ? (
              <div className="col-span-2 flex items-end sm:col-span-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  fullWidth
                  disabled={savingInventory}
                  onClick={() => void handleSaveBaseInventory()}
                >
                  <CheckCircleIcon className="h-3.5 w-3.5" />
                  {savingInventory ? "Guardando…" : "Actualizar precio/stock"}
                </Button>
              </div>
            ) : null}
          </div>
        </Card>
      ) : null}

      {lightboxImage ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Vista ampliada de imagen del producto"
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/70 p-4 backdrop-blur-[1px]"
        >
          <button
            type="button"
            aria-label="Cerrar imagen ampliada"
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 cursor-default"
          />
          <div className="relative z-10 flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-ui border border-line bg-surface shadow-low">
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
              <p className="truncate text-sm font-bold text-foreground">
                {lightboxImage.alt}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setLightboxImage(null)}
                aria-label="Cerrar"
              >
                <XIcon className="h-4 w-4" />
              </Button>
            </div>
            <div className="overflow-auto bg-background/60 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxImage.url}
                alt={lightboxImage.alt}
                className="mx-auto max-h-[75dvh] w-auto rounded-ui object-contain"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
