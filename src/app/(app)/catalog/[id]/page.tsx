import { Suspense } from "react";
import { StateCard } from "@/components/molecules/state-card";
import { ProductDetailWorkspace } from "@/components/organisms/catalog/product-detail-workspace";
import type { ProductDetailTab } from "@/hooks/catalog/use-product-detail-workspace";

function parseInitialTab(tab?: string): ProductDetailTab {
  if (tab === "variants" || tab === "units" || tab === "offers") {
    return tab;
  }
  return "details";
}

async function ProductDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ id }, resolvedSearch] = await Promise.all([params, searchParams]);
  return (
    <ProductDetailWorkspace
      productId={id}
      initialTab={parseInitialTab(resolvedSearch.tab)}
    />
  );
}

export default function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <StateCard
          tone="primary"
          title="Cargando producto"
          message="Obteniendo ficha técnica, especificaciones, variantes y ofertas…"
        />
      }
    >
      <ProductDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
