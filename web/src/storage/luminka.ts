import { StorageAdapter, StoreState } from "./types";
import { stateToXml, xmlToState } from "./xml";
import { createLuminkaClient } from "@/luminka-sdk";

export class LuminkaFileAdapter implements StorageAdapter {
    private client = createLuminkaClient();
    private trackedFile: ReturnType<typeof this.client.trackedTextFile> | null = null;
    private unsubscribeExternal: (() => void) | null = null;

    constructor(private filePath: string = "stickygator.xml") {}

    async load(): Promise<StoreState | null> {
        await this.client.connect();
        this.trackedFile = this.client.trackedTextFile(this.filePath, { debounceMs: 500 });

        try {
            const text = await this.trackedFile.load();
            if (!text || !text.trim()) {
                return null;
            }
            return xmlToState(text);
        } catch (error) {
            // If file does not exist yet, return null so defaults are created
            if (error instanceof Error && (error.message.includes("not found") || error.message.includes("no such file"))) {
                return null;
            }
            throw error;
        }
    }

    async save(state: StoreState): Promise<void> {
        if (!this.trackedFile) {
            throw new Error("LuminkaFileAdapter not initialized. Call load() first.");
        }
        const xml = stateToXml(state);
        await this.trackedFile.save(xml);
    }

    watch(callback: (state: StoreState) => void): () => void {
        if (!this.trackedFile) {
            throw new Error("LuminkaFileAdapter not initialized. Call load() first.");
        }
        this.unsubscribeExternal = this.trackedFile.onExternalChange((text) => {
            try {
                const state = xmlToState(text);
                callback(state);
            } catch (err) {
                console.error("Failed to parse external XML change:", err);
            }
        });
        return () => {
            this.unsubscribeExternal?.();
            this.unsubscribeExternal = null;
        };
    }

    async clear(): Promise<void> {
        try {
            await this.client.remove(this.filePath);
        } catch {
            // File may not exist; that's fine
        }
    }

    async dispose(): Promise<void> {
        this.unsubscribeExternal?.();
        if (this.trackedFile) {
            await this.trackedFile.dispose();
            this.trackedFile = null;
        }
        this.client.disconnect();
    }
}
