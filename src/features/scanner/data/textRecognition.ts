import TextRecognition from "@react-native-ml-kit/text-recognition";
import type { OcrLine } from "../domain/receiptParser";

export async function recognizeLines(imageUri: string): Promise<OcrLine[]> {
    const result = await TextRecognition.recognize(imageUri);
    return result.blocks.flatMap((block) =>
        block.lines.map((line) => ({ text: line.text, frame: line.frame }))
    );
}
