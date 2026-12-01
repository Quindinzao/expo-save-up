export function formatCents(cents: number): string {
    return (cents / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
}

export function formatCentsAsDecimal(cents: number): string {
    return (cents / 100).toFixed(2).replace(".", ",");
}

export function parseCurrencyInput(text: string): number {
    const digits = text.replace(/\D/g, "");
    return digits ? parseInt(digits, 10) : 0;
}

export function maskCurrencyInput(value: string): string {
    const digits = value.replace(/\D/g, "");
    if (!digits) return "";

    const padded = parseInt(digits, 10).toString().padStart(3, "0");
    const cents = padded.slice(-2);
    const whole = padded.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    return `${whole},${cents}`;
}
