import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { WishlistContext, type WishlistState } from "./wishlist-context";

/** Favourites are a purely client-side convenience stored on this device. */
const STORAGE_KEY = "rcb-wishlist";
/** The public cars API caps an ids lookup at 100; beyond that saves would silently vanish. */
const MAX_WISHLIST = 100;

function readInitialIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string").slice(0, MAX_WISHLIST);
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(readInitialIds);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Storage can be unavailable (private mode); the list still works in-memory.
    }
  }, [ids]);

  // Keep tabs in sync: writes in another tab arrive as `storage` events.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setIds(readInitialIds());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = useCallback((id: string) => {
    setIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= MAX_WISHLIST) {
        toast.error(`Your wishlist can hold up to ${MAX_WISHLIST} cars. Remove one first.`);
        return current;
      }
      return [...current, id];
    });
  }, []);

  const clear = useCallback(() => setIds([]), []);

  const value = useMemo<WishlistState>(
    () => ({
      ids,
      count: ids.length,
      has: (id) => ids.includes(id),
      toggle,
      clear
    }),
    [ids, toggle, clear]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
