import { StorageAdapter } from "./types";
import { IndexedDBAdapter } from "./indexeddb";

let cachedAdapter: StorageAdapter | null = null;

/**
 * Returns the storage adapter for the current build mode.
 *
 * Desktop build (__LUMINKA__ = true):
 *   Dynamically imports LuminkaFileAdapter and connects via WebSocket bridge.
 *   The Luminka SDK chunk is loaded only in desktop mode — never bundled in web/PWA builds.
 *   If the bridge is unreachable (WebSocket fails, chunk fails to load, etc.), falls back to IndexedDB.
 *
 * Web / PWA build (__LUMINKA__ = false):
 *   Uses IndexedDB via localforage. No Luminka code is loaded.
 *
 * Dev (__LUMINKA__ = false):
 *   Uses IndexedDB. The Luminka WebSocket bridge is not available in `vite dev`.
 */
export async function createStorageAdapter(): Promise<StorageAdapter> {
    if (cachedAdapter) return cachedAdapter;

    if (__LUMINKA__) {
        // DESKTOP MODE — try Luminka bridge, fall back to IndexedDB on any failure
        try {
            const { LuminkaFileAdapter } = await import("./luminka");
            const luminka = new LuminkaFileAdapter();
            await luminka.load();
            cachedAdapter = luminka;
            console.log("[Storage] ✅ Luminka file adapter active (XML sync → stickygator.xml)");
            return luminka;
        } catch (err) {
            console.error("[Storage] ❌ Luminka bridge failed:", err);
            console.warn("[Storage] ⚠️ Falling back to IndexedDB (in-memory, no file on disk)");
            cachedAdapter = new IndexedDBAdapter();
            return cachedAdapter;
        }
    }

    // WEB / DEV: IndexedDB
    cachedAdapter = new IndexedDBAdapter();
    console.log("[Storage] IndexedDB adapter active (web/dev mode)");
    return cachedAdapter;
}

export function getStorageAdapter(): StorageAdapter | null {
    return cachedAdapter;
}
