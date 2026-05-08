export interface TabList {
    [key: string]: Tab;
}
export interface Tab {
    tab_id: string | number;
    name: string;
    order: number;
    notesAmount?: number;
}
export interface StickyNote {
    note_id: string | number;
    tab_id: string | number;
    x: number;
    y: number;
    scrollY?: number;
    width: number;
    height: number;
    color: string;
    created_at?: number;
    modified_at: number;
    content: string;
    pinned?: boolean;
    order?: number;
}
export type DisplayNotes = "board" | "grid";

export interface AppSettings {
    language: string;
    darkTheme: boolean;
    displayTabs: "top" | "sidebar";
    fontSize: number;
    storageMode: "indexedDB" | "jsonFile";
    storageModeFilePath: string;
    tutorialSeen?: boolean;
}

export interface Grid {
    cols: number;
    width: number;
}
