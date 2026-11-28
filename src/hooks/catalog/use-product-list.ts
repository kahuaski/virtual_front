"use client";

import { useCallback, useEffect, useState } from "react";
import { reportUnexpectedError } from "@/lib/ui/alerts";
import { productsService } from "@/services/products.service";
import type { Product } from "@/types/api";

const DEFAULT_PAGE_SIZE = 12;

export function useProductList(pageSize = DEFAULT_PAGE_SIZE) {
  const [items, setItems] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const loadPage = useCallback((nextPage: number) => {
    setPage(nextPage);
    setLoading(true);
    setError(null);
  }, []);

  const goToPreviousPage = useCallback(() => {
    loadPage(Math.max(1, page - 1));
  }, [loadPage, page]);

  const goToNextPage = useCallback(() => {
    loadPage(Math.min(totalPages, page + 1));
  }, [loadPage, page, totalPages]);

  useEffect(() => {
    const controller = new AbortController();

    productsService
      .list({ page, limit: pageSize }, controller.signal)
      .then((response) => {
        setItems(response.items);
        setTotal(response.total);
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }

        reportUnexpectedError(caught);
        setError("No se pudo cargar el catálogo.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [page, pageSize]);

  return {
    items,
    page,
    totalPages,
    loading,
    error,
    goToPreviousPage,
    goToNextPage,
  };
}
