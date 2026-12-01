export function formatCents(cents: number): string {
    return (cents / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
}

export function parseCurrencyInput(text: string): number {
    const digits = text.replace(/\D/g, "");
    return digits ? parseInt(digits, 10) : 0;
}
