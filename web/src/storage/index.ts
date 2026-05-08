import { StorageAdapter } from "./types";
import { IndexedDBAdapter } from "./indexeddb";
import { LuminkaFileAdapter } from "./luminka";

let cachedAdapter: StorageAdapter | null = null;

export async function createStorageAdapter(): Promise<StorageAdapter> {
    if (cachedAdapter) return cachedAdapter;

    // Try Luminka first: if we can connect to the WebSocket bridge, we are in desktop mode
    try {
        const luminka = new LuminkaFileAdapter();
        await luminka.load(); // This connects and validates the bridge
        cachedAdapter = luminka;
        console.log("[Storage] Luminka file adapter active (XML sync)");
        return luminka;
    } catch {
        // Luminka not available; fall back to IndexedDB (pure web / PWA / dev server)
        cachedAdapter = new IndexedDBAdapter();
        console.log("[Storage] IndexedDB adapter active");
        return cachedAdapter;
    }
}

export function getStorageAdapter(): StorageAdapter | null {
    return cachedAdapter;
}
