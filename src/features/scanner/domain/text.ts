export function stripAccents(text: string): string {
    return text.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function normalizeForSearch(text: string): string {
    return ` ${stripAccents(text).toLowerCase().replace(/[^a-z0-9&]+/g, " ").trim()} `;
}

export function containsWord(haystack: string, word: string): boolean {
    return haystack.includes(` ${word} `);
}
