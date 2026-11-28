import { Button } from "@/components/atoms/button";

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
}

export function Pagination({
  page,
  totalPages,
  onPrevious,
  onNext,
}: PaginationProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Button
        variant="outline"
        size="sm"
        onClick={onPrevious}
        disabled={page <= 1}
      >
        Anterior
      </Button>
      <p className="text-sm text-muted">
        Página {page} de {totalPages}
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={onNext}
        disabled={page >= totalPages}
      >
        Siguiente
      </Button>
    </div>
  );
}
