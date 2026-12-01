import { formatMonthName } from "../../../shared/utils/date";
import { useYearSummary } from "../../records/hooks/useRecordQueries";

export function useExpensesChart(year: number) {
    const { months } = useYearSummary(year);

    return {
        bars: months.map((month, index) => ({ label: formatMonthName(index, "short"), value: month.outcome })),
        maxTotal: Math.max(...months.map((month) => month.outcome), 1),
    };
}
