import type { StorageEntityAdapter } from "../models/storageEntityAdapter.js";
import type { StorageLoadResult } from "../models/storageLoadResult.js";
import type { VersionedCollectionConfig } from "../models/versionedCollectionConfig.js";

function recordsFromJson(
  json: unknown,
  config: VersionedCollectionConfig,
): unknown[] | null {
  if (typeof json !== "object" || json === null) {
    return null;
  }
  const envelope = json as Record<string, unknown>;
  if (envelope.version !== config.version) {
    return null;
  }
  const items = envelope[config.itemsField];
  if (!Array.isArray(items)) {
    return null;
  }
  return items;
}

/** Parses and serializes versioned JSON collections for {@link StorageEntity} adapters. */
export class JsonStorageController<TEntity> {
  constructor(
    private readonly adapter: StorageEntityAdapter<TEntity>,
    private readonly collection: VersionedCollectionConfig,
  ) {}

  parse(raw: string): StorageLoadResult<TEntity> {
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      return { items: [], unreadable: [raw] };
    }

    const records = recordsFromJson(json, this.collection);
    if (records === null) {
      return { items: [], unreadable: [raw] };
    }

    const items: TEntity[] = [];
    const unreadable: unknown[] = [];
    const seenKeys = new Set<string>();

    for (const record of records) {
      const entity = this.adapter.loadEntity(record);
      if (entity === null) {
        unreadable.push(record);
        continue;
      }
      if (this.adapter.entityKey !== undefined) {
        const key = this.adapter.entityKey(entity);
        if (seenKeys.has(key)) {
          continue;
        }
        seenKeys.add(key);
      }
      items.push(entity);
    }

    return { items, unreadable };
  }

  stringify(items: readonly TEntity[]): string {
    const serialized: unknown[] = [];
    for (const entity of items) {
      serialized.push(this.adapter.serializeEntity(entity));
    }
    const envelope: Record<string, unknown> = {
      version: this.collection.version,
      [this.collection.itemsField]: serialized,
    };
    return JSON.stringify(envelope);
  }
}