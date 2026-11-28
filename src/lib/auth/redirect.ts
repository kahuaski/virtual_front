export function safeNextPath(next: string | undefined): string {
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.startsWith("/sign-in")
  ) {
    return "/dashboard";
  }

  return next;
}
