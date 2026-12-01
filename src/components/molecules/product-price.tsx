export interface ProductPriceProps {
  price: string;
  currency?: string;
  basePrice?: string;
  discountAmount?: string;
  className?: string;
}

export function ProductPrice({
  price,
  currency = "",
  basePrice,
  discountAmount,
  className = "",
}: ProductPriceProps) {
  return (
    <div className={className}>
      <p className="text-sm font-bold text-foreground">
        {price}{" "}
        {currency ? (
          <span className="text-xs font-medium text-muted">{currency}</span>
        ) : null}
      </p>
      {basePrice && discountAmount ? (
        <p className="mt-0.5 text-xs font-medium text-success">
          Base {basePrice} · Desc. {discountAmount}
        </p>
      ) : (
        <p className="mt-0.5 text-xs text-muted">Venta directa</p>
      )}
    </div>
  );
}
