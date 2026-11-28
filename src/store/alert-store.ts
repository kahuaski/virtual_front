import { create } from "zustand";

export type AlertVariant = "error" | "success" | "info";

export interface UiAlertInput {
  variant: AlertVariant;
  title?: string;
  message: string;
  details?: string[];
}

export interface UiAlert extends UiAlertInput {
  id: string;
  key: string;
}

interface AlertState {
  alerts: UiAlert[];
  show: (input: UiAlertInput) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

let alertSequence = 0;

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  show: (input) => {
    const id = `${Date.now()}-${++alertSequence}`;
    const key = [
      input.variant,
      input.title ?? "",
      input.message,
      ...(input.details ?? []),
    ].join("|");

    set((state) => {
      if (state.alerts.some((alert) => alert.key === key)) {
        return state;
      }

      return {
        alerts: [...state.alerts, { ...input, id, key }].slice(-3),
      };
    });

    return id;
  },
  dismiss: (id) =>
    set((state) => ({
      alerts: state.alerts.filter((alert) => alert.id !== id),
    })),
  clear: () => set({ alerts: [] }),
}));
