import { LIFE_LENS_NAMESPACE } from "./preferences-model";

export interface StorageAdapter {
  readonly kind: "persistent" | "memory";
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
  keys(): readonly string[];
}

export class MemoryStorageAdapter implements StorageAdapter {
  readonly kind = "memory" as const;
  private readonly records = new Map<string, string>();

  get(key: string): string | null {
    return this.records.get(key) ?? null;
  }

  set(key: string, value: string): void {
    this.records.set(key, value);
  }

  remove(key: string): void {
    this.records.delete(key);
  }

  keys(): readonly string[] {
    return [...this.records.keys()];
  }
}

export class WebStorageAdapter implements StorageAdapter {
  readonly kind = "persistent" as const;

  constructor(private readonly storage: Storage) {}

  get(key: string): string | null {
    return this.storage.getItem(key);
  }

  set(key: string, value: string): void {
    this.storage.setItem(key, value);
  }

  remove(key: string): void {
    this.storage.removeItem(key);
  }

  keys(): readonly string[] {
    return Array.from({ length: this.storage.length }, (_, index) =>
      this.storage.key(index),
    ).filter((key): key is string => key !== null);
  }
}

export type StorageBoundary = Readonly<{
  adapter: StorageAdapter;
  warning: string | null;
}>;

export function createStorageBoundary(storage: Storage | undefined): StorageBoundary {
  if (!storage) return memoryBoundary();

  try {
    const probeKey = `${LIFE_LENS_NAMESPACE}storage-probe`;
    storage.setItem(probeKey, "ok");
    storage.removeItem(probeKey);
    return { adapter: new WebStorageAdapter(storage), warning: null };
  } catch {
    return memoryBoundary();
  }
}

export function resetLifeLensData(adapter: StorageAdapter): void {
  const keys = adapter.keys().filter((key) => key.startsWith(LIFE_LENS_NAMESPACE));
  const snapshot = keys.map((key) => [key, adapter.get(key)] as const);

  try {
    for (const key of keys) adapter.remove(key);
  } catch (error) {
    for (const [key, value] of snapshot) {
      if (value !== null) adapter.set(key, value);
    }
    throw error;
  }
}

function memoryBoundary(): StorageBoundary {
  return {
    adapter: new MemoryStorageAdapter(),
    warning:
      "Persistent storage is unavailable. Changes will stay in this tab only; LifeLens will not claim they are saved on this device.",
  };
}
