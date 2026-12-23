import { Badge } from "@/components/atoms/badge";
import { ButtonLink } from "@/components/atoms/button";
import { LayersIcon, PackageIcon, TagIcon } from "@/components/atoms/icons";
import { ProductPrice } from "@/components/molecules/product-price";
import { getStockHealth, StockBar } from "@/components/molecules/stock-bar";
import { cn } from "@/lib/ui/cn";
import type { Product } from "@/types/api";

export interface ProductTableRowProps {
  product: Product;
  selected: boolean;
  onToggleSelect: (id: string) => void;
}

export function ProductTableRow({
  product,
  selected,
  onToggleSelect,
}: ProductTableRowProps) {
  const stock = product.inventory ? product.inventory.stock : null;
  const stockHealth = getStockHealth(stock);
  const price =
    product.pricing?.finalPrice ?? product.inventory?.unitPriceAmount ?? "—";
  const currency =
    product.pricing?.currency ?? product.inventory?.currency ?? "";
  const variantCount = product.variants?.length ?? 0;
  const primaryImage =
    product.images.find((image) => image.isPrimary) ?? product.images[0];

  const statusBadge = !product.isActive
    ? { label: "Inactivo", variant: "neutral" as const }
    : stockHealth === "out"
      ? { label: "Sin stock", variant: "danger" as const }
      : stockHealth === "low"
        ? { label: "Últimas u.", variant: "accent" as const }
        : { label: "Disponible", variant: "success" as const };

  return (
    <tr
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-3 border-b border-line p-4 transition-colors duration-150 ease-[var(--ease-out-ui)] last:border-b-0 md:table-row md:p-0 md:hover:bg-primary-soft/35",
        selected ? "bg-primary-soft/30" : "bg-surface",
      )}
    >
      <td className="block pt-1 md:table-cell md:w-12 md:px-5 md:py-4 md:align-middle">
        <input
          type="checkbox"
          checked={selected}
          onChange={() => onToggleSelect(product.id)}
          aria-label={`Seleccionar ${product.name}`}
          className="h-4 w-4 cursor-pointer rounded-ui border-line accent-primary"
        />
      </td>

      <td className="block min-w-0 md:table-cell md:px-4 md:py-4 md:align-middle">
        <div className="flex min-w-0 items-start gap-3 md:items-center md:gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-ui border border-line bg-primary-soft/60 text-primary-strong md:h-11 md:w-11">
            {primaryImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={primaryImage.url}
                alt={primaryImage.altText ?? product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <PackageIcon className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="text-sm font-semibold break-words text-foreground md:truncate">
                {product.name}
              </p>
              {product.isFeatured ? (
                <Badge variant="accent" size="sm">
                  Destacado
                </Badge>
              ) : null}
              {product.pricing?.badgeText ? (
                <Badge variant="primary" size="sm">
                  {product.pricing.badgeText}
                </Badge>
              ) : null}
              {variantCount > 0 ? (
                <Badge variant="primary" size="sm">
                  <LayersIcon className="h-3 w-3" />
                  {variantCount} var.
                </Badge>
              ) : null}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 md:gap-2">
              <span className="max-w-full truncate rounded-ui border border-primary-line bg-primary-soft px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary-strong">
                {product.slug}
              </span>
              {product.weightGrams ? (
                <span className="rounded-ui border border-line bg-surface px-1.5 py-0.5 text-[11px] font-medium text-muted tabular-nums">
                  {product.weightGrams} g
                </span>
              ) : null}
              {product.description ? (
                <span className="line-clamp-2 text-xs text-muted md:line-clamp-1">
                  {product.description}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </td>

      <td className="col-span-2 block border-t border-line pt-3 tabular-nums md:table-cell md:border-t-0 md:px-4 md:py-4 md:align-middle">
        <p className="mb-1 text-[10px] font-semibold tracking-wider text-muted uppercase md:hidden">
          Precio
        </p>
        <ProductPrice
          price={price}
          currency={currency}
          basePrice={product.pricing?.basePrice}
          discountAmount={product.pricing?.discountAmount}
        />
      </td>

      <td className="col-span-2 block md:table-cell md:px-4 md:py-4 md:align-middle">
        <p className="mb-1 text-[10px] font-semibold tracking-wider text-muted uppercase md:hidden">
          Distribución de stock
        </p>
        <StockBar stock={stock} kind={product.kind} />
      </td>

      <td className="col-span-2 flex items-center justify-between gap-2 border-t border-line pt-3 md:table-cell md:border-t-0 md:px-5 md:py-4 md:text-right md:align-middle">
        <span className="text-[10px] font-semibold tracking-wider text-muted uppercase md:hidden">
          Disponibilidad
        </span>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Badge variant={statusBadge.variant} size="sm">
            {statusBadge.label}
          </Badge>
          <ButtonLink
            href={`/catalog/${product.id}?tab=offers`}
            variant={product.pricing ? "secondary" : "ghost"}
            size="sm"
          >
            <TagIcon className="h-3.5 w-3.5" />
            Ofertas
          </ButtonLink>
          <ButtonLink
            href={`/catalog/${product.id}`}
            variant="outline"
            size="sm"
          >
            Gestionar
          </ButtonLink>
        </div>
      </td>
    </tr>
  );
}
