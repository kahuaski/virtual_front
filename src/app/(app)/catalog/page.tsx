import { SectionHeader } from "@/components/molecules/section-header";
import { ProductList } from "@/components/organisms/catalog/product-list";

export default function CatalogPage() {
  return (
    <>
      <SectionHeader
        eyebrow="Catálogo"
        title="Productos de Llmatiba"
        titleAs="h1"
        titleSize="lg"
        description="Precios, estados y disponibilidad vienen calculados por la API."
      />

      <ProductList />
    </>
  );
}
