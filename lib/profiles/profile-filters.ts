import {GROUPS_PROFESSIONS, MOTHER_TONGUES, RELIGIONS_AND_CASTES} from "@/lib/constants";
import {COMMUNITIES, COMMUNITY_ORDER, type CommunityId} from "@/lib/landing/communities";
import {
    AGE_RANGES,
    GENDER_OPTIONS,
    type AgeRangeValue,
    type GenderValue,
    type RawSearchParams,
} from "@/lib/landing/directory-params";
import {EDUCATION_LEVELS, MARITAL_STATUSES, type EducationLevel, type MaritalStatus} from "@/lib/landing/filter-options";

export type CommunityFilter = CommunityId | "all";

export interface ProfileFilters {
    community: CommunityFilter;
    gender?: GenderValue;
    age?: AgeRangeValue;
    marital?: MaritalStatus;
    education?: EducationLevel;
    profession?: string;
    caste?: string;
    motherTongue?: string;
    page: number;
}

export const ALL_PROFESSIONS: string[] = GROUPS_PROFESSIONS.flatMap((group) => group.roles);

export function getCastesFor(community: CommunityFilter): string[] {
    if (community === "all") return [];
    return COMMUNITIES[community].religions.flatMap((religion: string) => RELIGIONS_AND_CASTES[religion] ?? []);
}

const first = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

export function parseProfileFilters(raw: RawSearchParams): ProfileFilters {
    const communityValue = first(raw.community)?.toLowerCase();
    const community: CommunityFilter = COMMUNITY_ORDER.find((id) => id === communityValue) ?? "all";

    const gender = first(raw.gender)?.toLowerCase();
    const age = first(raw.age);
    const marital = first(raw.marital)?.toLowerCase();
    const education = first(raw.education);
    const profession = first(raw.profession);
    const caste = first(raw.caste);
    const motherTongue = first(raw.motherTongue);
    const page = Number.parseInt(first(raw.page) ?? "1", 10);

    return {
        community,
        gender: GENDER_OPTIONS.find((option) => option.value === gender)?.value,
        age: AGE_RANGES.find((range) => range.value === age)?.value,
        marital: MARITAL_STATUSES.find((status) => status === marital),
        education: EDUCATION_LEVELS.find((level) => level === education),
        profession: ALL_PROFESSIONS.find((role) => role === profession),
        caste: getCastesFor(community).find((item) => item === caste),
        motherTongue: MOTHER_TONGUES.find((tongue: string) => tongue === motherTongue),
        page: Number.isFinite(page) && page > 0 ? Math.min(page, 500) : 1,
    };
}

export function buildProfilesHref(filters: Partial<ProfileFilters>) {
    const search = new URLSearchParams();

    if (filters.community && filters.community !== "all") search.set("community", filters.community);
    if (filters.gender) search.set("gender", filters.gender);
    if (filters.age) search.set("age", filters.age);
    if (filters.marital) search.set("marital", filters.marital);
    if (filters.education) search.set("education", filters.education);
    if (filters.profession) search.set("profession", filters.profession);
    if (filters.caste) search.set("caste", filters.caste);
    if (filters.motherTongue) search.set("motherTongue", filters.motherTongue);
    if (filters.page && filters.page > 1) search.set("page", String(filters.page));

    const query = search.toString();
    return query ? `/profiles?${query}` : "/profiles";
}

export const countActiveFilters = (filters: ProfileFilters) =>
    [
        filters.gender,
        filters.age,
        filters.marital,
        filters.education,
        filters.profession,
        filters.caste,
        filters.motherTongue,
    ].filter(Boolean).length;