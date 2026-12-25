import type {Metadata} from "next";
import Link from "next/link";
import {redirect} from "next/navigation";
import {Users} from "lucide-react";
import {Button} from "@/components/ui/button";
import {PublicProfileCard} from "@/components/landing/public-profile-card";
import {ActiveFilters} from "@/components/landing/active-filters";
import {CommunityTabs} from "@/components/landing/community-tabs";
import {ProfileFilterDialog} from "@/components/landing/profile-filter-dialog";
import {ProfilesPagination} from "@/components/landing/profiles-pagination";
import {COMMUNITIES} from "@/lib/landing/communities";
import type {RawSearchParams} from "@/lib/landing/directory-params";
import {searchPublicProfiles} from "@/lib/landing/public-profiles";
import {buildProfilesHref, parseProfileFilters} from "@/lib/profiles/profile-filters";

export const metadata: Metadata = {
    title: "Browse Profiles | Jeevana Matrimony",
    description:
        "Browse approved Jeevana profiles by community, age, education and more. Sign in to unlock photos and introductions.",
};

export default async function ProfilesPage({searchParams}: {searchParams: Promise<RawSearchParams>}) {
    const filters = parseProfileFilters(await searchParams);
    const community = filters.community === "all" ? null : COMMUNITIES[filters.community];

    const result = await searchPublicProfiles(filters).catch((error) => {
        console.error("[PROFILES_PAGE_ERROR]:", error);
        return null;
    });

    if (result && result.total > 0 && filters.page > result.pageCount) {
        redirect(buildProfilesHref({...filters, page: result.pageCount}));
    }

    return (
        <>
            <main className="w-full">
                {/*<PageHero*/}
                {/*    kicker={community ? `${community.label} · profiles` : "Browse profiles"}*/}
                {/*    title={community ? community.directoryHeading : "Approved profiles from every community"}*/}
                {/*    description="Guests see limited, private details. Sign in to unlock photos and send introductions."*/}
                {/*/>*/}

                <section className="bg-background px-4 pt-20 pb-16 sm:px-6 lg:pt-24 lg:pb-12">
                    <div className="mx-auto max-w-7xl space-y-6">
                        <CommunityTabs filters={filters}/>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-[#635A50] tabular-nums">
                                {result
                                    ? `${result.total} ${result.total === 1 ? "profile" : "profiles"} found`
                                    : "Profiles unavailable"}
                            </p>
                            <ProfileFilterDialog filters={filters}/>
                        </div>

                        <ActiveFilters filters={filters}/>

                        {result === null ? (
                            <div className="space-y-3 rounded-lg border border-[#E8E2D7] bg-white p-10 text-center">
                                <h2 className="font-editorial text-xl text-black">We couldn&apos;t load the profiles</h2>
                                <p className="text-xs text-[#635A50]">Please try again in a moment.</p>
                                <Button asChild variant="outline">
                                    <Link href={buildProfilesHref(filters)}>Try again</Link>
                                </Button>
                            </div>
                        ) : result.profiles.length === 0 ? (
                            <div className="space-y-3 rounded-lg border border-[#E8E2D7] bg-white p-10 text-center">
                                <Users className="mx-auto h-9 w-9 text-primary opacity-80"/>
                                <h2 className="font-editorial text-xl font-medium text-black">
                                    No profiles match these filters
                                </h2>
                                <p className="mx-auto max-w-md text-xs leading-relaxed text-[#635A50]">
                                    Try widening the age range or removing a filter.
                                </p>
                                <Button asChild variant="outline">
                                    <Link href={buildProfilesHref({community: filters.community})}>Clear filters</Link>
                                </Button>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                                    {result.profiles.map((profile) => (
                                        <PublicProfileCard key={profile.reference} profile={profile}/>
                                    ))}
                                </div>
                                <ProfilesPagination filters={filters} pageCount={result.pageCount}/>
                            </>
                        )}
                    </div>
                </section>
            </main>
        </>
    );
}