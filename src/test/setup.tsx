import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { afterEach, beforeEach, vi } from "vitest";
import { useAlertStore } from "@/store/alert-store";
import { useLoadingStore } from "@/store/loading-store";

type MockLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: string;
  children: ReactNode;
};

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: MockLinkProps) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

beforeEach(() => {
  useAlertStore.getState().clear();
  useLoadingStore.setState({ count: 0 });
});

afterEach(() => {
  cleanup();
});
