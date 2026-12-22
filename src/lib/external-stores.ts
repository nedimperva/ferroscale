/**
 * Tiny external stores for useSyncExternalStore — avoids hydration mismatches
 * while keeping preferences in localStorage.
 */

/** `onChange` runs after every `set` — how synced settings tell sync they moved. */
interface StoreOptions {
  onChange?: () => void;
}

export function createBoolStore(key: string, defaultValue: boolean, options?: StoreOptions) {
  let _listeners: Array<() => void> = [];
  function subscribe(cb: () => void) {
    _listeners = [..._listeners, cb];
    return () => { _listeners = _listeners.filter((l) => l !== cb); };
  }
  function getSnapshot(): boolean {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return defaultValue;
      return raw === "true";
    } catch { return defaultValue; }
  }
  function getServerSnapshot(): boolean { return defaultValue; }
  function toggle() {
    set(!getSnapshot());
  }
  function set(value: boolean) {
    try { localStorage.setItem(key, String(value)); } catch { /* noop */ }
    for (const l of _listeners) l();
    options?.onChange?.();
  }
  return { subscribe, getSnapshot, getServerSnapshot, toggle, set };
}

export function createStringStore<T extends string>(key: string, defaultValue: T, options?: StoreOptions) {
  let _listeners: Array<() => void> = [];
  function subscribe(cb: () => void) {
    _listeners = [..._listeners, cb];
    return () => { _listeners = _listeners.filter((l) => l !== cb); };
  }
  function getSnapshot(): T {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return defaultValue;
      return raw as T;
    } catch { return defaultValue; }
  }
  function getServerSnapshot(): T { return defaultValue; }
  function set(value: T) {
    try { localStorage.setItem(key, value); } catch { /* noop */ }
    for (const l of _listeners) l();
    options?.onChange?.();
  }
  return { subscribe, getSnapshot, getServerSnapshot, set };
}

export function createNumberStore(
  key: string,
  defaultValue: number,
  clamp?: (v: number) => number,
  options?: StoreOptions,
) {
  let _listeners: Array<() => void> = [];
  function subscribe(cb: () => void) {
    _listeners = [..._listeners, cb];
    return () => { _listeners = _listeners.filter((l) => l !== cb); };
  }
  function getSnapshot(): number {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return defaultValue;
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? (clamp ? clamp(parsed) : parsed) : defaultValue;
    } catch { return defaultValue; }
  }
  function getServerSnapshot(): number { return defaultValue; }
  function set(value: number) {
    if (!Number.isFinite(value)) return;
    const next = clamp ? clamp(value) : value;
    try { localStorage.setItem(key, String(next)); } catch { /* noop */ }
    for (const l of _listeners) l();
    options?.onChange?.();
  }
  return { subscribe, getSnapshot, getServerSnapshot, set };
}


/**
 * A JSON value in localStorage. The parsed snapshot is cached against the raw
 * string, so `useSyncExternalStore` sees the same object until it changes.
 * `normalize` returns null for anything it can't read, which falls back to
 * the default.
 */
export function createJsonStore<T>(
  key: string,
  defaultValue: T,
  normalize: (raw: unknown) => T | null,
  options?: StoreOptions,
) {
  let _listeners: Array<() => void> = [];
  let cachedRaw: string | null | undefined;
  let cachedValue: T = defaultValue;
  function subscribe(cb: () => void) {
    _listeners = [..._listeners, cb];
    return () => { _listeners = _listeners.filter((l) => l !== cb); };
  }
  function getSnapshot(): T {
    let raw: string | null;
    try { raw = localStorage.getItem(key); } catch { return defaultValue; }
    if (raw === cachedRaw) return cachedValue;
    cachedRaw = raw;
    if (raw === null) {
      cachedValue = defaultValue;
    } else {
      try {
        cachedValue = normalize(JSON.parse(raw)) ?? defaultValue;
      } catch {
        cachedValue = defaultValue;
      }
    }
    return cachedValue;
  }
  function getServerSnapshot(): T { return defaultValue; }
  function set(value: T) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* noop */ }
    for (const l of _listeners) l();
    options?.onChange?.();
  }
  return { subscribe, getSnapshot, getServerSnapshot, set };
}
