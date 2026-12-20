import {getAccurateAge} from "@/helpers/format-date";
import type {CandidateProfile, PartnerPrefs, ScoredMatch} from "@/types";

export const MIN_MATCH_SCORE = 40;

const inList = (list: string[] | null | undefined, value: string | null) =>
    !!value && !!list?.length && list.includes(value);

export function scoreCandidate(
    candidate: CandidateProfile,
    prefs: PartnerPrefs,
): ScoredMatch {
    let score = 0;
    const reasons: string[] = [];

    const age = candidate.dob
        ? getAccurateAge(new Date(candidate.dob).toISOString().split("T")[0])
        : null;

    const {preferredMinAge: min, preferredMaxAge: max} = prefs;
    if (
        typeof age === "number" &&
        (min != null || max != null) &&
        (min == null || age >= min) &&
        (max == null || age <= max)
    ) {
        score += 25;
        reasons.push("Age within preference");
    }

    // if (
    //     candidate.maritalStatus &&
    //     prefs.preferredMaritalStatuses === candidate.maritalStatus
    // ) {
    //     score += 20;
    //     reasons.push("Marital status matched");
    // }

    if (inList(prefs.preferredEducationLevels, candidate.educationLevel)) {
        score += 20;
        reasons.push("Education tier matched");
    }

    if (inList(prefs.preferredProfessions, candidate.profession)) {
        score += 20;
        reasons.push("Profession field matched");
    }

    if (inList(prefs.preferredAnnualIncomeRanges, candidate.annualIncomeRange)) {
        score += 15;
        reasons.push("Income level matched");
    }

    return {score, reasons};
}