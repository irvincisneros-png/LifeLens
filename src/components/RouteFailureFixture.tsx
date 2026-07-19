"use client";

export function RouteFailureFixture({ enabled }: { enabled: boolean }) {
  if (enabled) throw new Error("Intentional recoverable route test fixture");
  return null;
}
