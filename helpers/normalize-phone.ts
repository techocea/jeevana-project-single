export function normalizeSlPhone(raw: string): string | null {
    const digits = raw.replace(/\D/g, "");
    if (digits.startsWith("94") && digits.length === 11) return digits;
    if (digits.startsWith("0") && digits.length === 10) return `94${digits.slice(1)}`;
    if (digits.startsWith("7") && digits.length === 9) return `94${digits}`;
    return null;
}