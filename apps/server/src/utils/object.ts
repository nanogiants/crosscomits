// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function removeNullValues<T extends Record<string, any>>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== null)) as T;
}
