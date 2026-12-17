import { Suspense } from "react";
import { StateCard } from "@/components/molecules/state-card";
import { ProductDetailWorkspace } from "@/components/organisms/catalog/product-detail-workspace";

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductDetailWorkspace productId={id} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <StateCard
          tone="primary"
          title="Cargando producto"
          message="Obteniendo ficha técnica, especificaciones y variantes…"
        />
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
