import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { recordsRepository } from "../database/repositories/recordsRepository";
import { categoriesRepository } from "../database/repositories/categoryRepository";
import { usersRepository } from "../database/repositories/usersRepositories";
import { todayISO } from "../utils/date";
import { buildBackupJson, buildRecordsCsv } from "./backupFormat";

export class SharingUnavailableError extends Error {}

async function shareTextFile(fileName: string, content: string, mimeType: string, uti: string) {
    if (!(await Sharing.isAvailableAsync())) {
        throw new SharingUnavailableError("Sharing is not available on this device");
    }

    const file = new File(Paths.cache, fileName);
    if (file.exists) file.delete();
    file.create();
    file.write(content);

    await Sharing.shareAsync(file.uri, { mimeType, UTI: uti, dialogTitle: fileName });
}

export async function exportRecordsCsv() {
    const csv = buildRecordsCsv(recordsRepository.getAllWithCategories());
    await shareTextFile(`saveup-registros-${todayISO()}.csv`, csv, "text/csv", "public.comma-separated-values-text");
}

export async function exportBackupJson() {
    const json = buildBackupJson({
        user: usersRepository.getCurrent(),
        categories: categoriesRepository.getAll(),
        records: recordsRepository.getAllWithCategories(),
        exceptions: recordsRepository.getAllExceptions(),
    });
    await shareTextFile(`saveup-backup-${todayISO()}.json`, json, "application/json", "public.json");
}
