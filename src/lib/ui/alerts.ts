import { ApiError, getErrorMessage, isApiError } from "@/lib/http/api-error";
import { useAlertStore } from "@/store/alert-store";

function getAlertTitle(error: unknown): string {
  if (error instanceof ApiError) {
    return error.status === 0 ? "Error de conexión" : `Error ${error.status}`;
  }

  return "Error";
}

function getAlertBody(error: unknown): { message: string; details: string[] } {
  if (error instanceof ApiError) {
    const details = error.details.filter((detail) => detail.length > 0);
    const joinedDetails = details.join("; ");

    if (joinedDetails && joinedDetails === error.message) {
      return {
        message:
          details.length === 1 ? details[0] : "La API rechazó la solicitud",
        details: details.length > 1 ? details : [],
      };
    }

    return { message: getErrorMessage(error), details };
  }

  return { message: getErrorMessage(error), details: [] };
}

export function showGlobalError(error: unknown): void {
  const { message, details } = getAlertBody(error);

  useAlertStore.getState().show({
    variant: "error",
    title: getAlertTitle(error),
    message,
    details,
  });
}

export function reportUnexpectedError(error: unknown): void {
  if (!isApiError(error)) {
    showGlobalError(error);
  }
}

export function showGlobalSuccess(message: string, title = "Listo"): void {
  useAlertStore.getState().show({
    variant: "success",
    title,
    message,
  });
}

export function showGlobalValidationAlert(
  messages: string[],
  title = "Revisa el formulario",
): void {
  const details = messages.filter((message) => message.trim().length > 0);

  if (details.length === 0) {
    return;
  }

  useAlertStore.getState().show({
    variant: "error",
    title,
    message: "Hay campos que necesitan corrección.",
    details,
  });
}
