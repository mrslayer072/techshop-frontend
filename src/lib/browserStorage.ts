import { useSyncExternalStore } from "react";

// React needs the same snapshot during export and hydration. After hydration,
// use the stored string (or null for a missing key) and listen for changes.
export function browserStorage(key: string) {
  let fallback: string | null | undefined;

  function read() {
    if (fallback !== undefined) return fallback;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function write(value: string | null) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
      fallback = undefined;
    } catch {
      // Keep this tab usable when the browser blocks storage.
      fallback = value;
    }
    // Browsers only send the native event to the other tabs.
    window.dispatchEvent(new StorageEvent("storage", { key }));
  }

  function subscribe(notify: () => void) {
    const onChange = (event: StorageEvent) => {
      if (event.key === key || event.key === null) notify();
    };
    window.addEventListener("storage", onChange);
    return () => window.removeEventListener("storage", onChange);
  }

  function useValue() {
    return useSyncExternalStore(subscribe, read, () => undefined);
  }

  return { read, write, useValue };
}
