export function normalizeSlPhone(raw: string): string | null {
    const digits = raw.replace(/[\s\-()]/g, "");
    let e164: string;

    if (/^0\d{9}$/.test(digits)) e164 = `+94${digits.slice(1)}`;
    else if (/^94\d{9}$/.test(digits)) e164 = `+${digits}`;
    else if (/^\+94\d{9}$/.test(digits)) e164 = digits;
    else return null;

    return e164;
}