/** A help gate is earned by a complete, parseable response, not a button click. */
export function hasCompleteTextAttempt(values: readonly unknown[]): boolean {
  return values.every(
    (value) =>
      typeof value === "string" &&
      value.trim().length > 0 &&
      !/<[^>]*>|\*\*|\[[^\]]*\]\(/.test(value),
  );
}
