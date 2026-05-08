import localforage from "localforage";
import { StorageAdapter, StoreState } from "./types";

export class IndexedDBAdapter implements StorageAdapter {
    async load(): Promise<StoreState | null> {
        const raw = await localforage.getItem<string>("store");
        if (!raw) return null;
        return JSON.parse(raw) as StoreState;
    }

    async save(state: StoreState): Promise<void> {
        await localforage.setItem("store", JSON.stringify(state));
    }

    async clear(): Promise<void> {
        await localforage.clear();
    }
}
