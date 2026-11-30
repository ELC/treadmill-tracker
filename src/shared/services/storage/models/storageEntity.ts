/** Domain types that persist via JSON / localStorage controllers. */
export abstract class StorageEntity<TStored = unknown> {
  abstract serialize(): TStored;
}