import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "@/components/molecules/pagination";

describe("Pagination", () => {
  it("deshabilita Anterior en la primera página y llama a Siguiente", () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    render(
      <Pagination
        page={1}
        totalPages={3}
        onPrevious={onPrevious}
        onNext={onNext}
      />,
    );

    const previous = screen.getByRole("button", { name: /anterior/i });
    expect(previous).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /siguiente/i }));
    expect(onNext).toHaveBeenCalledOnce();
    expect(onPrevious).not.toHaveBeenCalled();
  });

  it("deshabilita Siguiente en la última página y llama a Anterior", () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    render(
      <Pagination
        page={3}
        totalPages={3}
        onPrevious={onPrevious}
        onNext={onNext}
      />,
    );

    expect(screen.getByRole("button", { name: /siguiente/i })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /anterior/i }));
    expect(onPrevious).toHaveBeenCalledOnce();
    expect(onNext).not.toHaveBeenCalled();
  });
});
