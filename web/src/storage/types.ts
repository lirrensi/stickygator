import type { TabList, StickyNote, AppSettings } from "@/store/types";

export interface StoreState {
    tabs: TabList;
    notes: { [key: string]: StickyNote };
    currentTabIndex: string | number;
    appSettings: AppSettings;
}

export interface StorageAdapter {
    load(): Promise<StoreState | null>;
    save(state: StoreState): Promise<void>;
    clear?(): Promise<void>;
    watch?(callback: (state: StoreState) => void): () => void;
}
