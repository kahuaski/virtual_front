export type ClassValue = string | false | null | undefined;

/**
 * Joins Tailwind class tokens cleanly, omitting falsy entries.
 */
export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}
