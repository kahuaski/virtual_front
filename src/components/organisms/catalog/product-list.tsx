"use client";

import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import { ProductCard } from "@/components/organisms/catalog/product-card";
import { useProductList } from "@/hooks/catalog/use-product-list";

export function ProductList() {
  const {
    items,
    page,
    totalPages,
    loading,
    error,
    goToPreviousPage,
    goToNextPage,
  } = useProductList();

  if (loading) {
    return <StateCard message="Cargando productos…" role="status" />;
  }

  if (error) {
    return <StateCard tone="danger" message={error} role="alert" />;
  }

  return (
    <section className="space-y-6">
      {items.length === 0 ? (
        <StateCard message="No hay productos disponibles." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        onPrevious={goToPreviousPage}
        onNext={goToNextPage}
      />
    </section>
  );
}
