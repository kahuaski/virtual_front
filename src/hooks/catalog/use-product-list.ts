"use client";

import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getStockHealth } from "@/components/molecules/stock-bar";
import { reportUnexpectedError } from "@/lib/ui/alerts";
import { AuthContext } from "@/providers/auth-provider";
import { productsService } from "@/services/products.service";
import { useRealtimeResourceVersion } from "@/store/realtime-sync-store";
import type { Product, ProductKind, ProductListSort } from "@/types/api";

const DEFAULT_PAGE_SIZE = 12;

export type StockFilter = "all" | "optimal" | "low" | "out" | "critical";
export type KindFilter = "all" | ProductKind;

export interface ProductListStats {
  total: number;
  optimalCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  criticalCount: number;
}

export function useProductList(pageSize = DEFAULT_PAGE_SIZE) {
  const auth = useContext(AuthContext);
  const [items, setItems] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const productsSyncVersion = useRealtimeResourceVersion("products");

  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [sortBy, setSortBy] = useState<ProductListSort>("newest");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const canWriteCatalog = auth?.hasPermission("catalog:write") ?? false;
  const tenantLabel = auth?.user?.tenantId ?? "Todas las empresas";

  const loadPage = useCallback((nextPage: number) => {
    setPage(nextPage);
    setLoading(true);
    setError(null);
    setSelectedIds([]);
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setSelectedIds([]);
    setReloadTick((tick) => tick + 1);
  }, []);

  const goToPreviousPage = useCallback(() => {
    loadPage(Math.max(1, page - 1));
  }, [loadPage, page]);

  const goToNextPage = useCallback(() => {
    loadPage(Math.min(totalPages, page + 1));
  }, [loadPage, page, totalPages]);

  useEffect(() => {
    const controller = new AbortController();

    const params = {
      page,
      limit: pageSize,
      ...(featuredOnly ? { featured: true } : {}),
      ...(onSaleOnly ? { onSale: true } : {}),
      ...(sortBy !== "newest" ? { sort: sortBy } : {}),
    };

    productsService
      .list(params, controller.signal)
      .then((response) => {
        setItems(response.items);
        setTotal(response.total);
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }

        reportUnexpectedError(caught);
        setError("No se pudo cargar la lista de productos.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [
    featuredOnly,
    onSaleOnly,
    page,
    pageSize,
    productsSyncVersion,
    reloadTick,
    sortBy,
  ]);

  const stats = useMemo<ProductListStats>(() => {
    let optimalCount = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    for (const product of items) {
      const health = getStockHealth(
        product.inventory ? product.inventory.stock : null,
      );

      if (health === "optimal") {
        optimalCount += 1;
      } else if (health === "low") {
        lowStockCount += 1;
      } else if (health === "out") {
        outOfStockCount += 1;
      }
    }

    return {
      total,
      optimalCount,
      lowStockCount,
      outOfStockCount,
      criticalCount: lowStockCount + outOfStockCount,
    };
  }, [items, total]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((product) => {
      if (kindFilter !== "all" && product.kind !== kindFilter) {
        return false;
      }

      if (stockFilter !== "all") {
        const health = getStockHealth(
          product.inventory ? product.inventory.stock : null,
        );

        if (stockFilter === "critical") {
          if (health !== "low" && health !== "out") {
            return false;
          }
        } else if (health !== stockFilter) {
          return false;
        }
      }

      if (!query) {
        return true;
      }

      return (
        product.name.toLowerCase().includes(query) ||
        product.slug.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
      );
    });
  }, [items, kindFilter, search, stockFilter]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    kindFilter !== "all" ||
    stockFilter !== "all" ||
    featuredOnly ||
    onSaleOnly ||
    sortBy !== "newest";

  const resetFilters = useCallback(() => {
    setSearch("");
    setKindFilter("all");
    setStockFilter("all");
    setFeaturedOnly(false);
    setOnSaleOnly(false);
    setSortBy("newest");
  }, []);

  const filterCriticalStock = useCallback(() => {
    setStockFilter("critical");
  }, []);

  const allSelected =
    filteredItems.length > 0 &&
    filteredItems.every((item) => selectedIds.includes(item.id));

  const toggleSelectAll = useCallback(() => {
    if (allSelected) {
      setSelectedIds([]);
      return;
    }

    setSelectedIds(filteredItems.map((item) => item.id));
  }, [allSelected, filteredItems]);

  const toggleSelectRow = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  return {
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
  };
}
