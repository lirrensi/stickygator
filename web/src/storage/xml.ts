import type { TabList, Tab, StickyNote, AppSettings } from "@/store/types";
import type { StoreState } from "./types";

export function stateToXml(state: StoreState): string {
    const doc = document.implementation.createDocument(null, "stickygator", null);
    const root = doc.documentElement;
    root.setAttribute("version", "1");

    // meta
    const meta = doc.createElement("meta");
    const currentTabIndex = doc.createElement("currentTabIndex");
    currentTabIndex.textContent = String(state.currentTabIndex ?? "");
    meta.appendChild(currentTabIndex);
    root.appendChild(meta);

    // settings
    const settings = doc.createElement("settings");
    const settingsMap: Record<string, string> = {
        language: state.appSettings.language ?? "en",
        darkTheme: String(state.appSettings.darkTheme ?? false),
        displayTabs: state.appSettings.displayTabs ?? "top",
        fontSize: String(state.appSettings.fontSize ?? 16),
        storageMode: state.appSettings.storageMode ?? "indexedDB",
        storageModeFilePath: state.appSettings.storageModeFilePath ?? "",
    };
    if (state.appSettings.tutorialSeen) {
        settingsMap.tutorialSeen = "true";
    }
    for (const [key, value] of Object.entries(settingsMap)) {
        const el = doc.createElement(key);
        el.textContent = value;
        settings.appendChild(el);
    }
    root.appendChild(settings);

    // tabs
    const tabsEl = doc.createElement("tabs");
    Object.values(state.tabs).forEach((tab) => {
        const tabEl = doc.createElement("tab");
        tabEl.setAttribute("id", String(tab.tab_id));
        tabEl.setAttribute("order", String(tab.order ?? 0));
        const nameEl = doc.createElement("name");
        nameEl.textContent = tab.name;
        tabEl.appendChild(nameEl);
        tabsEl.appendChild(tabEl);
    });
    root.appendChild(tabsEl);

    // notes
    const notesEl = doc.createElement("notes");
    Object.values(state.notes).forEach((note) => {
        const noteEl = doc.createElement("note");
        noteEl.setAttribute("id", String(note.note_id));
        noteEl.setAttribute("tabId", String(note.tab_id));
        if (note.order !== undefined) {
            noteEl.setAttribute("order", String(note.order));
        }

        const fields: Array<[string, string | number | boolean | undefined]> = [
            ["x", note.x],
            ["y", note.y],
            ["scrollY", note.scrollY],
            ["width", note.width],
            ["height", note.height],
            ["color", note.color],
            ["createdAt", note.created_at],
            ["modifiedAt", note.modified_at],
            ["pinned", note.pinned],
        ];

        fields.forEach(([tag, value]) => {
            if (value !== undefined) {
                const el = doc.createElement(tag);
                el.textContent = String(value);
                noteEl.appendChild(el);
            }
        });

        const contentEl = doc.createElement("content");
        contentEl.appendChild(doc.createCDATASection(note.content ?? ""));
        noteEl.appendChild(contentEl);

        notesEl.appendChild(noteEl);
    });
    root.appendChild(notesEl);

    const serializer = new XMLSerializer();
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(doc);
}

export function xmlToState(xmlText: string): StoreState {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, "application/xml");

    // Check for parser errors
    const parserError = doc.querySelector("parsererror");
    if (parserError) {
        throw new Error("XML parsing error: " + parserError.textContent);
    }

    const root = doc.documentElement;
    if (root.nodeName !== "stickygator") {
        throw new Error(`Invalid root element: expected "stickygator", got "${root.nodeName}"`);
    }

    const getText = (parent: Element | Document, tag: string): string => {
        const el = parent.getElementsByTagName(tag)[0];
        return el?.textContent ?? "";
    };

    const meta = root.getElementsByTagName("meta")[0];
    const currentTabIndex = meta ? getText(meta, "currentTabIndex") : "";

    const settingsEl = root.getElementsByTagName("settings")[0];
    const appSettings: AppSettings = {
        language: getText(settingsEl, "language") || "en",
        darkTheme: getText(settingsEl, "darkTheme") === "true",
        displayTabs: (getText(settingsEl, "displayTabs") as "top" | "sidebar") || "top",
        fontSize: Number(getText(settingsEl, "fontSize")) || 16,
        storageMode: (getText(settingsEl, "storageMode") as "indexedDB" | "jsonFile") || "indexedDB",
        storageModeFilePath: getText(settingsEl, "storageModeFilePath") || "",
        tutorialSeen: getText(settingsEl, "tutorialSeen") === "true" || undefined,
    };

    const tabs: TabList = {};
    const tabsEl = root.getElementsByTagName("tabs")[0];
    if (tabsEl) {
        const tabNodes: Element[] = Array.from(tabsEl.getElementsByTagName("tab"));
        tabNodes.forEach((tabEl: Element) => {
            const tab_id = tabEl.getAttribute("id") ?? "";
            const tab: Tab = {
                tab_id,
                name: getText(tabEl, "name"),
                order: Number(tabEl.getAttribute("order")) || 0,
            };
            tabs[tab_id] = tab;
        });
    }

    const notes: { [key: string]: StickyNote } = {};
    const notesEl = root.getElementsByTagName("notes")[0];
    if (notesEl) {
        const noteNodes: Element[] = Array.from(notesEl.getElementsByTagName("note"));
        noteNodes.forEach((noteEl: Element) => {
            const note_id = noteEl.getAttribute("id") ?? "";
            const tab_id = noteEl.getAttribute("tabId") ?? "";

            const contentEl = noteEl.getElementsByTagName("content")[0];
            let content = "";
            if (contentEl) {
                const firstChild = contentEl.firstChild;
                if (firstChild && firstChild.nodeType === Node.CDATA_SECTION_NODE) {
                    content = (firstChild as CDATASection).data;
                } else {
                    content = contentEl.textContent ?? "";
                }
            }

            const getNum = (tag: string): number | undefined => {
                const el = noteEl.getElementsByTagName(tag)[0];
                const txt = el?.textContent;
                return txt ? Number(txt) : undefined;
            };

            const note: StickyNote = {
                note_id,
                tab_id,
                x: getNum("x") ?? 0,
                y: getNum("y") ?? 0,
                scrollY: getNum("scrollY"),
                width: getNum("width") ?? 200,
                height: getNum("height") ?? 200,
                color: getText(noteEl, "color") || "#ffcc00",
                created_at: getNum("createdAt"),
                modified_at: getNum("modifiedAt") ?? Date.now(),
                content,
                pinned: getText(noteEl, "pinned") === "true",
                order: Number(noteEl.getAttribute("order")) || 0,
            };
            notes[note_id] = note;
        });
    }

    return {
        tabs,
        notes,
        currentTabIndex: currentTabIndex || "",
        appSettings,
    };
}
