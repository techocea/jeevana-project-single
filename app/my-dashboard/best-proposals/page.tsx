import {db} from "@/lib/db";
import {and, asc, desc, eq, ilike, isNotNull, or} from "drizzle-orm";
import {partnerPreferences, profileMatches, profiles} from "@/drizzle/schema";
import {calculateUserMatchesAction} from "@/app/actions/matchmaking-action";
import MatchingProfileCard from "@/components/landing/matching-profile-card";
import {getCurrentUser} from "@/app/actions/profile-actions";
import {Button} from "@/components/ui/button";
import {AlertCircle, Pen, Search} from "lucide-react";
import TitleHeader from "@/components/dashboard/title-header";

import {Separator} from "@/components/ui/separator";
import FilterOptions from "@/components/landing/filter-options";

type Props = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

const BestProposalsPage = async ({searchParams}: Props) => {
    const {data: currentUser} = await getCurrentUser();

    if (!currentUser) {
        return (
            <div className="flex items-center justify-center min-h-100 text-red-500 font-medium">
                <p>User not authenticated</p>
            </div>
        );
    }

    const currentUserId = currentUser.id;
    const params = await searchParams;

    const search = one(params.search).trim();
    const religion = one(params.religion);
    const country = one(params.country);
    const verifiedOnly = one(params.verifiedOnly) === "true";
    const photosOnly = one(params.photosOnly) === "true";
    const sortBy = one(params.sortBy) || "score";

    // Calculate once if this user has no matches yet (ignores filters)
    const [existing] = await db
        .select({id: profileMatches.id})
        .from(profileMatches)
        .where(eq(profileMatches.userId, currentUserId))
        .limit(1);

    if (!existing) await calculateUserMatchesAction(currentUserId);

    const conditions = [
        eq(profileMatches.userId, currentUserId),
        eq(profiles.status, "approved"),
    ];

    if (search) {
        const term = `%${search}%`;
        conditions.push(
            or(
                ilike(profiles.profession, term),
                ilike(profiles.educationLevel, term),
                ilike(profiles.city, term),
            )!,
        );
    }
    if (religion) conditions.push(eq(profiles.religion, religion));
    if (country) conditions.push(eq(profiles.country, country));
    if (verifiedOnly) conditions.push(eq(profiles.isVerified, true));
    if (photosOnly) conditions.push(isNotNull(profiles.profilePic), eq(profiles.photoVisible, true));

    const orderBy =
        sortBy === "recent" ? [desc(profiles.createdAt)]
            : sortBy === "age_asc" ? [desc(profiles.dob)]
                : sortBy === "age_desc" ? [asc(profiles.dob)]
                    : [desc(profileMatches.score)];

    const matchingProfiles = await db
        .select({
            match: {
                id: profileMatches.id,
                userId: profileMatches.userId,
                matchedProfileId: profileMatches.matchedProfileId,
                score: profileMatches.score,
                matchReasons: profileMatches.matchReasons,
                viewedAt: profileMatches.viewedAt,
                updatedAt: profileMatches.updatedAt,
            },
            matchedProfile: {
                id: profiles.id,
                profileID: profiles.profileID,
                fullName: profiles.fullName,
                profession: profiles.profession,
                religion: profiles.religion,
                dob: profiles.dob,
                educationLevel: profiles.educationLevel,
                city: profiles.city,
                country: profiles.country,
                profilePic: profiles.profilePic,
                photoVisible: profiles.photoVisible,
                narrative: profiles.narrative,
                createdAt: profiles.createdAt,
                height: profiles.height,
            },
            partnerPreference: {
                preferredProfession: partnerPreferences.preferredProfessions,
                preferredMinAge: partnerPreferences.preferredMinAge,
                preferredMaxAge: partnerPreferences.preferredMaxAge,
            },
        })
        .from(profileMatches)
        .innerJoin(profiles, eq(profileMatches.matchedProfileId, profiles.id))
        .leftJoin(partnerPreferences, eq(partnerPreferences.userId, profiles.userId))
        .where(and(...conditions))
        .orderBy(...orderBy);

    const countryRows = await db
        .selectDistinct({country: profiles.country})
        .from(profiles)
        .where(and(eq(profiles.status, "approved"), isNotNull(profiles.country)))
        .orderBy(asc(profiles.country));

    const countryOptions = countryRows.map(({country}) => ({
        label: country!,
        value: country!,
    }));

    console.log("MATCHING PROFILES FROM DB:", matchingProfiles.length);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between w-full">
                <TitleHeader title={"Best Matrimonial Proposals"}
                             description={"Verified candidate advertisements aligned with your preferences. Confidentiality strictly respected."}/>
            </div>

            <Separator/>
            <FilterOptions
                countryOptions={countryOptions}
                totalResults={matchingProfiles.length}
            />
            <section className="flex flex-col gap-8">
                <div className="flex-3 flex flex-col items-left justify-center gap-6">

                    {matchingProfiles.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {matchingProfiles.map((row) => (
                            <MatchingProfileCard
                                key={row.match.id}
                                match={row.matchedProfile}
                                partnerPreference={row.partnerPreference}
                            />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white space-y-2 p-8 rounded-lg border border-strong text-center shadow-2xs">
                            <div
                                className="w-12 h-12 rounded-full bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mx-auto mb-3">
                                <AlertCircle className="w-6 h-6"/>
                            </div>
                            <h3 className="font-editorial text-lg font-semibold text-[#1F1B18]">
                                No Matching Proposals Found
                            </h3>
                            <p className="text-xs text-[#554D45] max-w-md mx-auto">
                                We couldn&apos;t find any candidate advertisements matching your selected combination of
                                religion,
                                location, or search filters.
                            </p>
                            <Button>
                                Reset All Filters
                            </Button>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default BestProposalsPage;
