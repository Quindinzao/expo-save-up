import { DependencyList, useEffect, useState } from "react";
import { subscribeToTables, TableName } from "./changes";

function sameDependencies(previous: DependencyList, next: DependencyList): boolean {
    return previous.length === next.length && previous.every((value, index) => Object.is(value, next[index]));
}

export function useLiveQuery<T>(query: () => T, deps: DependencyList, tables: readonly TableName[]): T {
    const [version, setVersion] = useState(0);
    const [snapshot, setSnapshot] = useState(() => ({ deps, version, data: query() }));
    const tablesKey = tables.join(",");

    useEffect(() => {
        const watchedTables = tablesKey.split(",") as TableName[];
        return subscribeToTables(watchedTables, () => setVersion((current) => current + 1));
    }, [tablesKey]);

    if (snapshot.version !== version || !sameDependencies(snapshot.deps, deps)) {
        const next = { deps, version, data: query() };
        setSnapshot(next);
        return next.data;
    }

    return snapshot.data;
}
