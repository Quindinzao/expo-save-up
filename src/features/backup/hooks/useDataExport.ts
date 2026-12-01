import { useState } from "react";
import { Alert } from "react-native";
import { exportBackupJson, exportRecordsCsv, SharingUnavailableError } from "../data/exportData";

export function useDataExport() {
    const [isExporting, setIsExporting] = useState(false);

    async function run(exporter: () => Promise<void>) {
        if (isExporting) return;
        setIsExporting(true);
        try {
            await exporter();
        } catch (e) {
            if (e instanceof SharingUnavailableError) {
                Alert.alert("Indisponível", "O compartilhamento de arquivos não está disponível neste aparelho.");
            } else {
                Alert.alert("Erro", "Não foi possível exportar seus dados. Tente novamente.");
                console.error(e);
            }
        } finally {
            setIsExporting(false);
        }
    }

    return {
        isExporting,
        exportCsv: () => run(exportRecordsCsv),
        exportBackup: () => run(exportBackupJson),
    };
}
