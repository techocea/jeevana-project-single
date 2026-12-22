import {DEFAULT_COMMUNITY_ID, parseCommunityId, type CommunityId} from "./communities";
import {EDUCATION_LEVELS, MARITAL_STATUSES, type EducationLevel, type MaritalStatus} from "./filter-options";

export const PAGE_SIZE = 12;

export const AGE_RANGES = [
    {value: "18-24", label: "18 – 24 years", min: 18, max: 24},
    {value: "25-29", label: "25 – 29 years", min: 25, max: 29},
    {value: "30-34", label: "30 – 34 years", min: 30, max: 34},
    {value: "35-39", label: "35 – 39 years", min: 35, max: 39},
    {value: "40+", label: "40+ years", min: 40, max: null},
] as const;

export type AgeRangeValue = (typeof AGE_RANGES)[number]["value"];

export const GENDER_OPTIONS = [
    {value: "female", label: "Bride (Female)"},
    {value: "male", label: "Groom (Male)"},
] as const;

export type GenderValue = (typeof GENDER_OPTIONS)[number]["value"];

export interface DirectoryParams {
    community: CommunityId;
    gender?: GenderValue;
    age?: AgeRangeValue;
    education?: EducationLevel;
    marital?: MaritalStatus;
    page: number;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

export function parseDirectoryParams(raw: RawSearchParams): DirectoryParams {
    const gender = first(raw.gender)?.toLowerCase();
    const age = first(raw.age);
    const education = first(raw.education);
    const marital = first(raw.marital)?.toLowerCase();
    const page = Number.parseInt(first(raw.page) ?? "1", 10);

    return {
        community: parseCommunityId(first(raw.community)),
        gender: GENDER_OPTIONS.find((option) => option.value === gender)?.value,
        age: AGE_RANGES.find((range) => range.value === age)?.value,
        education: EDUCATION_LEVELS.find((level) => level === education),
        marital: MARITAL_STATUSES.find((status) => status === marital),
        page: Number.isFinite(page) && page > 0 ? Math.min(page, 500) : 1,
    };
}

export function buildDirectoryHref(params: Partial<DirectoryParams>) {
    const search = new URLSearchParams();

    search.set("community", params.community ?? DEFAULT_COMMUNITY_ID);
    if (params.gender) search.set("gender", params.gender);
    if (params.age) search.set("age", params.age);
    if (params.education) search.set("education", params.education);
    if (params.marital) search.set("marital", params.marital);
    if (params.page && params.page > 1) search.set("page", String(params.page));

    return `/?${search.toString()}`;
}