jest.mock("expo-sqlite", () => require("../../test/expoSqliteMock"));

describe("subscribeToTables", () => {
    let subscribeToTables: typeof import("../changes").subscribeToTables;
    let emitDatabaseChange: (tableName: string) => void;

    beforeEach(() => {
        jest.useFakeTimers();
        jest.isolateModules(() => {
            subscribeToTables = require("../changes").subscribeToTables;
            emitDatabaseChange = require("expo-sqlite").emitDatabaseChange;
        });
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it("coalesces row events into a single notification per tick", () => {
        const onChange = jest.fn();
        subscribeToTables(["records"], onChange);

        emitDatabaseChange("records");
        emitDatabaseChange("records");
        emitDatabaseChange("record_exceptions");
        expect(onChange).not.toHaveBeenCalled();

        jest.runAllTimers();
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it("only notifies subscribers of the changed tables", () => {
        const onRecords = jest.fn();
        const onCategories = jest.fn();
        subscribeToTables(["records", "record_exceptions"], onRecords);
        subscribeToTables(["categories"], onCategories);

        emitDatabaseChange("record_exceptions");
        jest.runAllTimers();

        expect(onRecords).toHaveBeenCalledTimes(1);
        expect(onCategories).not.toHaveBeenCalled();
    });

    it("stops notifying after unsubscribing", () => {
        const onChange = jest.fn();
        const unsubscribe = subscribeToTables(["categories"], onChange);

        unsubscribe();
        emitDatabaseChange("categories");
        jest.runAllTimers();

        expect(onChange).not.toHaveBeenCalled();
    });
});
