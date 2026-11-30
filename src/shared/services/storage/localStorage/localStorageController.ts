import type { JsonStorageController } from "../json/jsonStorageController.js";

/** Persists a versioned JSON collection in `window.localStorage`. */
export class LocalStorageController<TEntity> {
  constructor(
    private readonly storageKey: string,
    private readonly unreadableStorageKey: string,
    private readonly json: JsonStorageController<TEntity>,
  ) {}

  load(): TEntity[] {
    if (typeof window === "undefined") {
      return [];
    }
    const raw = window.localStorage.getItem(this.storageKey);
    if (!raw) {
      return [];
    }
    const { items, unreadable } = this.json.parse(raw);
    if (unreadable.length > 0) {
      this.preserveUnreadable(unreadable);
    }
    return items;
  }

  save(items: readonly TEntity[]): void {
    window.localStorage.setItem(this.storageKey, this.json.stringify(items));
  }

  private preserveUnreadable(entries: readonly unknown[]): void {
    const preserved = this.loadPreservedUnreadable();
    const preservedJson = new Set(preserved.map((entry) => JSON.stringify(entry)));
    for (const entry of entries) {
      const entryJson = JSON.stringify(entry);
      if (preservedJson.has(entryJson)) {
        continue;
      }
      preservedJson.add(entryJson);
      preserved.push(entry);
    }
    window.localStorage.setItem(
      this.unreadableStorageKey,
      JSON.stringify(preserved),
    );
  }

  private loadPreservedUnreadable(): unknown[] {
    const raw = window.localStorage.getItem(this.unreadableStorageKey);
    if (!raw) {
      return [];
    }
    try {
      const json: unknown = JSON.parse(raw);
      if (Array.isArray(json)) {
        return json;
      }
    } catch {
      // Keep the corrupt backup itself as one entry.
    }
    return [raw];
  }
}