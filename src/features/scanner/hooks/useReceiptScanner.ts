import { useState } from "react";
import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { recognizeLines } from "../data/textRecognition";
import { parseReceipt } from "../domain/receiptParser";
import { suggestCategory } from "../domain/categorySuggestion";
import { describeMissingFields, toRecordPrefill } from "../domain/receiptPrefill";
import type { RecordPrefill } from "../../records/domain/recordForm";
import { categoriesRepository } from "../../categories/data/categoriesRepository";
import { todayISO } from "../../../shared/utils/date";

async function takePhoto(): Promise<string | null> {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
        Alert.alert(
            "Câmera não autorizada",
            "Permita o acesso à câmera nas configurações do aparelho para ler cupons e notas fiscais."
        );
        return null;
    }

    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 1 });
    if (result.canceled) return null;
    return result.assets[0]?.uri ?? null;
}

export function useReceiptScanner() {
    const [isScanning, setIsScanning] = useState(false);

    async function scan(): Promise<RecordPrefill | null> {
        if (isScanning) return null;

        const photoUri = await takePhoto();
        if (!photoUri) return null;

        setIsScanning(true);
        try {
            const lines = await recognizeLines(photoUri);
            const receipt = parseReceipt(lines, todayISO());
            const categoryId = suggestCategory(
                receipt.merchantName,
                lines.map((line) => line.text).join("\n"),
                categoriesRepository.getByType("outgoing")
            );
            const prefill = toRecordPrefill(receipt, categoryId);
            const missing = describeMissingFields(prefill);

            if (missing.length === 3) {
                Alert.alert(
                    "Leitura sem resultado",
                    "Não foi possível identificar informações no documento. Tente uma foto mais nítida, com o cupom inteiro e bem iluminado."
                );
                return null;
            }

            if (missing.length > 0) {
                Alert.alert("Confira os dados", `Não foi possível identificar: ${missing.join(", ")}. Preencha manualmente.`);
            }

            return prefill;
        } catch (e) {
            Alert.alert("Erro", "Não foi possível ler o documento. Tente novamente.");
            console.error(e);
            return null;
        } finally {
            setIsScanning(false);
        }
    }

    return { scan, isScanning };
}
