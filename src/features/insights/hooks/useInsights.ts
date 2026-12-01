import { useLiveQuery } from "../../../shared/database/useLiveQuery";
import { addMonths, toMonthKey } from "../../../shared/utils/date";
import { recordsRepository } from "../../records/data/recordsRepository";
import { buildInsights, summarizeSpending } from "../domain/insights";

const HISTORY_MONTHS = 3;

function spendingFor(month: string) {
    return summarizeSpending(recordsRepository.getRecordsByMonthWithCategories(month));
}

export function useInsights() {
    return useLiveQuery(
        () => {
            const currentMonth = toMonthKey(new Date());
            const previousMonths = Array.from({ length: HISTORY_MONTHS }, (_, index) =>
                spendingFor(addMonths(currentMonth, -(index + 1)))
            );
            return buildInsights(spendingFor(currentMonth), previousMonths);
        },
        [],
        ["records", "record_exceptions", "categories"]
    );
}
