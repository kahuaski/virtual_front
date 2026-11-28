import { Card } from "@/components/atoms/card";
import { ProductPrice } from "@/components/molecules/product-price";
import type { Product } from "@/types/api";

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const price =
    product.pricing?.finalPrice ?? product.inventory?.unitPriceAmount ?? "—";
  const currency =
    product.pricing?.currency ?? product.inventory?.currency ?? "";

  return (
    <Card as="article" padding="none" className="p-5">
      <h2 className="font-display text-xl text-foreground">{product.name}</h2>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">
        {product.description}
      </p>
      <ProductPrice price={price} currency={currency} className="mt-4" />
    </Card>
  );
}
