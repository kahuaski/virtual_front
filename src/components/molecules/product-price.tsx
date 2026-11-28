export interface ProductPriceProps {
  price: string;
  currency?: string;
  className?: string;
}

export function ProductPrice({
  price,
  currency = "",
  className = "",
}: ProductPriceProps) {
  return (
    <p className={`text-sm font-semibold text-primary ${className}`.trim()}>
      {price} {currency}
    </p>
  );
}
