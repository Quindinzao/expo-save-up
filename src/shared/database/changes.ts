import { addDatabaseChangeListener } from "expo-sqlite";

export type TableName = "users" | "categories" | "records" | "record_exceptions";

type Listener = (changedTables: ReadonlySet<string>) => void;

const listeners = new Set<Listener>();
let pendingTables = new Set<string>();
let flushScheduled = false;
let listeningToDatabase = false;

function flush() {
    flushScheduled = false;
    const changedTables = pendingTables;
    pendingTables = new Set();
    listeners.forEach((listener) => listener(changedTables));
}

export function notifyTableChanged(tableName: string) {
    pendingTables.add(tableName);
    if (!flushScheduled) {
        flushScheduled = true;
        setTimeout(flush, 0);
    }
}

function listenToDatabase() {
    if (listeningToDatabase) return;
    listeningToDatabase = true;
    addDatabaseChangeListener((event) => notifyTableChanged(event.tableName));
}

export function subscribeToTables(tables: readonly TableName[], onChange: () => void): () => void {
    listenToDatabase();

    const listener: Listener = (changedTables) => {
        if (tables.some((table) => changedTables.has(table))) onChange();
    };

    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}
