import { useLiveQuery } from "../../../shared/database/useLiveQuery";
import { recordsRepository } from "../data/recordsRepository";

export function useDayRecords(date: string) {
    return useLiveQuery(
        () => recordsRepository.getByDate(date),
        [date],
        ["records", "record_exceptions", "categories"]
    );
}

export function useMonthSummary(month: string) {
    return useLiveQuery(
        () => recordsRepository.getMonthSummary(month),
        [month],
        ["records", "record_exceptions"]
    );
}

export function useYearSummary(year: number) {
    return useLiveQuery(
        () => {
            const months = recordsRepository.getYearlyTotalsGroupedByMonth(String(year));
            return {
                months,
                income: months.reduce((sum, month) => sum + month.income, 0),
                outcome: months.reduce((sum, month) => sum + month.outcome, 0),
            };
        },
        [year],
        ["records", "record_exceptions"]
    );
}
