import {convertCmToFeetInches} from "@/helpers/measurement-utils";

export const toTitleCase = (value: string | null | undefined) =>
    value ? value.replace(/\b\w/g, (char) => char.toUpperCase()) : "";

export const getGenderLabel = (gender: string | null) => {
    const normalized = gender?.toLowerCase();
    if (normalized === "female") return "Bride";
    if (normalized === "male") return "Groom";
    return "";
};

export const getHeightLabel = (heightCm: number | null) =>
    heightCm ? convertCmToFeetInches(String(heightCm)).formatted : "";