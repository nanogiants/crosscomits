type Entries<T> = {
  [K in keyof T]: [K, T[K]];
}[keyof T][];

export function objectEntriesGeneric<T extends Record<string, unknown>>(obj: T) {
  return Object.entries(obj) as Entries<T>;
}

export function objectKeysGeneric<T extends Record<string, unknown> | object>(obj: T) {
  return Object.keys(obj) as (keyof T)[];
}
