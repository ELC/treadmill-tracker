/** Bridges a {@link StorageEntity} to generic JSON / localStorage controllers. */
export type StorageEntityAdapter<TEntity> = {
  serializeEntity(entity: TEntity): unknown;
  loadEntity(record: unknown): TEntity | null;
  /** When set, only the first loaded entity per key is kept. */
  entityKey?(entity: TEntity): string;
};