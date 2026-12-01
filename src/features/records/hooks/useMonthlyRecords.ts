import { useState } from "react";
import { formatMonthName, todayISO, toMonthKey } from "../../../shared/utils/date";
import { useMonthSummary } from "./useRecordQueries";

interface InitialMonth {
    month?: number;
    year?: number;
}

export function useMonthlyRecords(initial?: InitialMonth) {
    const [selectedDate, setSelectedDate] = useState(() =>
        initial?.year !== undefined && initial.month !== undefined
            ? new Date(initial.year, initial.month, 1)
            : new Date()
    );

    const month = toMonthKey(selectedDate);
    const summary = useMonthSummary(month);

    function changeMonth(offset: number) {
        setSelectedDate((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
    }

    const today = todayISO();

    return {
        label: `${formatMonthName(selectedDate.getMonth())} ${selectedDate.getFullYear()}`,
        days: summary.days,
        balance: summary.income - summary.outcome,
        newRecordDate: today.startsWith(month) ? today : `${month}-01`,
        goToPreviousMonth: () => changeMonth(-1),
        goToNextMonth: () => changeMonth(1),
    };
}
