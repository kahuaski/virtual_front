"use client";

import { Badge } from "@/components/atoms/badge";
import { Button, ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  BanIcon,
  CheckCircleIcon,
  FilterXIcon,
  LayoutGridIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  UploadIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Select } from "@/components/atoms/select";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { ProductTableRow } from "@/components/molecules/product-table-row";
import { StateCard } from "@/components/molecules/state-card";
import {
  useProductList,
  type KindFilter,
  type StockFilter,
} from "@/hooks/catalog/use-product-list";
import { iconBoxStyles } from "@/lib/ui/variants";
import type { ProductListSort } from "@/types/api";

export function ProductList() {
  const {
    items,
    filteredItems,
    page,
    total,
    totalPages,
    loading,
    error,
    stats,
    search,
    kindFilter,
    stockFilter,
    featuredOnly,
    onSaleOnly,
    sortBy,
    hasActiveFilters,
    selectedIds,
    allSelected,
    canWriteCatalog,
    tenantLabel,
    setSearch,
    setKindFilter,
    setStockFilter,
    setFeaturedOnly,
    setOnSaleOnly,
    setSortBy,
    resetFilters,
    filterCriticalStock,
    toggleSelectAll,
    toggleSelectRow,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = useProductList();

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Lista de Productos
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <Badge variant="primary" size="md" className="max-w-full">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-primary-strong"
              />
              <span className="truncate">
                Empresa: {tenantLabel} ({total} productos)
              </span>
            </Badge>
          </div>
          <p className="mt-2.5 max-w-2xl text-sm leading-6 text-muted">
            Precios, ofertas y disponibilidad sincronizados directamente desde
            la API.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={loading}
            className="flex-1 sm:flex-none"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>
          {canWriteCatalog ? (
            <>
              <ButtonLink
                href="/integrations"
                variant="secondary"
                size="sm"
                className="flex-1 sm:flex-none"
              >
                <UploadIcon className="h-3.5 w-3.5" />
                Carga masiva
              </ButtonLink>
              <ButtonLink
                href="/catalog/new"
                variant="primary"
                size="sm"
                className="flex-1 sm:flex-none"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                Nuevo Producto
              </ButtonLink>
            </>
          ) : null}
        </div>
      </div>

      {!loading && !error && stats.criticalCount > 0 ? (
        <Card
          tone="accent"
          padding="none"
          className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4"
        >
          <div className="flex min-w-0 items-start gap-3">
            <span
              aria-hidden="true"
              className={iconBoxStyles({
                tone: "danger",
                size: "md",
                className: "sm:h-10 sm:w-10",
              })}
            >
              <AlertTriangleIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-foreground">
                  Alerta de stock en esta página
                </p>
                <Badge variant="danger" size="sm">
                  {stats.criticalCount} críticos
                </Badge>
              </div>
              <p className="mt-1 text-xs leading-5 text-muted">
                Se detectaron {stats.lowStockCount} productos con stock bajo y{" "}
                {stats.outOfStockCount} agotados.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {stockFilter === "critical" ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={resetFilters}
                className="w-full sm:w-auto"
              >
                Ver todos
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={filterCriticalStock}
                className="w-full sm:w-auto"
              >
                Filtrar críticos
              </Button>
            )}
          </div>
        </Card>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Total productos"
          value={stats.total}
          tone="primary"
          icon={<LayoutGridIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Stock óptimo"
          value={stats.optimalCount}
          tone="success"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Stock bajo"
          value={stats.lowStockCount}
          tone="accent"
          icon={<AlertTriangleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Agotados"
          value={stats.outOfStockCount}
          tone="danger"
          icon={<BanIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      <Card padding="none" className="p-3.5 sm:p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
          <div className="relative min-w-0 flex-1 lg:max-w-md">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              type="search"
              tone="default"
              value={search}
              enterKeyHint="search"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre, slug o descripción…"
              aria-label="Buscar productos"
              className="pl-9"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:gap-2.5">
            <Select
              tone="default"
              controlSize="sm"
              value={kindFilter}
              onChange={(event) =>
                setKindFilter(event.target.value as KindFilter)
              }
              aria-label="Filtrar por modelo comercial"
              className="font-medium lg:w-auto"
            >
              <option value="all">Todos los modelos</option>
              <option value="STOCK">Stock</option>
              <option value="UNIQUE">Único</option>
            </Select>

            <Select
              tone="default"
              controlSize="sm"
              value={stockFilter}
              onChange={(event) =>
                setStockFilter(event.target.value as StockFilter)
              }
              aria-label="Filtrar por estado de stock"
              className="font-medium lg:w-auto"
            >
              <option value="all">Estado de Stock</option>
              <option value="optimal">Stock óptimo</option>
              <option value="low">Stock bajo</option>
              <option value="out">Agotados</option>
              <option value="critical">Críticos (bajo + agotado)</option>
            </Select>

            <Select
              tone="default"
              controlSize="sm"
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as ProductListSort)
              }
              aria-label="Ordenar productos"
              className="font-medium lg:w-auto"
            >
              <option value="newest">Más recientes</option>
              <option value="featured">Destacados</option>
              <option value="best_selling">Más vendidos</option>
              <option value="biggest_discount">Mayor descuento</option>
            </Select>

            <Button
              variant={featuredOnly ? "primary" : "outline"}
              size="sm"
              onClick={() => setFeaturedOnly((prev) => !prev)}
              aria-pressed={featuredOnly}
            >
              Destacados
            </Button>

            <Button
              variant={onSaleOnly ? "accent" : "outline"}
              size="sm"
              onClick={() => setOnSaleOnly((prev) => !prev)}
              aria-pressed={onSaleOnly}
            >
              En oferta
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={resetFilters}
              disabled={!hasActiveFilters}
              aria-label="Limpiar filtros"
              title="Limpiar filtros"
              className="sm:col-span-2 lg:h-9 lg:w-9 lg:p-0"
            >
              <FilterXIcon className="h-4 w-4" />
              <span className="lg:hidden">Limpiar filtros</span>
            </Button>
          </div>
        </div>
      </Card>

      {loading ? (
        <StateCard message="Cargando productos…" role="status" />
      ) : error ? (
        <StateCard tone="danger" message={error} role="alert" />
      ) : items.length === 0 ? (
        <StateCard message="No hay productos disponibles." />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="flex flex-col gap-2 border-b border-line bg-primary-soft/20 px-4 py-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <label className="flex cursor-pointer items-center gap-2.5 font-medium text-foreground">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                className="h-4 w-4 shrink-0 cursor-pointer rounded-ui border-line accent-primary"
              />
              <span className="leading-5 tabular-nums">
                Seleccionar página ({filteredItems.length} de {total} productos
                mostrados)
              </span>
              {selectedIds.length > 0 ? (
                <Badge variant="primary" size="sm" className="shrink-0">
                  {selectedIds.length} seleccionados
                </Badge>
              ) : null}
            </label>
            <span className="text-[11px] sm:text-xs">Lista actualizada</span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="p-6 text-center sm:p-8">
              <p className="text-sm text-muted">
                No hay productos que coincidan con los filtros actuales.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={resetFilters}
              >
                Limpiar filtros
              </Button>
            </div>
          ) : (
            <div className="md:overflow-x-auto">
              <table className="block w-full border-collapse text-left md:table md:min-w-[720px]">
                <thead className="hidden md:table-header-group">
                  <tr className="border-b border-line bg-surface text-[11px] font-semibold tracking-wider text-muted uppercase">
                    <th className="w-12 px-5 py-3">#</th>
                    <th className="px-4 py-3">Producto / Slug</th>
                    <th className="px-4 py-3">Precios (Unitario / Oferta)</th>
                    <th className="px-4 py-3">Distribución de Stock</th>
                    <th className="px-5 py-3 text-right">Disponibilidad</th>
                  </tr>
                </thead>
                <tbody className="block md:table-row-group">
                  {filteredItems.map((product) => (
                    <ProductTableRow
                      key={product.id}
                      product={product}
                      selected={selectedIds.includes(product.id)}
                      onToggleSelect={toggleSelectRow}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-line px-4 py-3.5 sm:px-5 sm:py-4">
            <Pagination
              page={page}
              totalPages={totalPages}
              onPrevious={goToPreviousPage}
              onNext={goToNextPage}
            />
          </div>
        </Card>
      )}
    </section>
  );
}
