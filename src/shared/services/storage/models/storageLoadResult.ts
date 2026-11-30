export type StorageLoadResult<TEntity> = {
  items: TEntity[];
  unreadable: unknown[];
};