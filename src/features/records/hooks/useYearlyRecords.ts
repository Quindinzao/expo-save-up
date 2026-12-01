import { useState } from "react";
import { useYearSummary } from "./useRecordQueries";

export function useYearlyRecords() {
    const [year, setYear] = useState(() => new Date().getFullYear());
    const summary = useYearSummary(year);

    return {
        year,
        months: summary.months.map((month, index) => ({
            index,
            income: month.income,
            outcome: month.outcome,
            hasRecords: month.income > 0 || month.outcome > 0,
        })),
        balance: summary.income - summary.outcome,
        goToPreviousYear: () => setYear((current) => current - 1),
        goToNextYear: () => setYear((current) => current + 1),
    };
}
