import Link from "next/link";
import {Users} from "lucide-react";
import {Button} from "@/components/ui/button";
import {COMMUNITIES} from "@/lib/landing/communities";
import {buildDirectoryHref, type DirectoryParams} from "@/lib/landing/directory-params";
import {getPublicProfiles} from "@/lib/landing/public-profiles";
import {CommunityFilters} from "./community-filters";
import {DirectoryPagination} from "./directory-pagination";
import {PublicProfileCard} from "./public-profile-card";

const SECTION_CLASS = "py-10 px-4 sm:px-6 lg:py-20 bg-background";

export const CommunityDirectory = async ({params}: {params: DirectoryParams}) => {
    const community = COMMUNITIES[params.community];

    const result = await getPublicProfiles(params).catch((error) => {
        console.error("[LANDING_DIRECTORY_ERROR]:", error);
        return null;
    });

    if (!result) {
        return (
            <section id="community-directory" className={SECTION_CLASS}>
                <div className="max-w-7xl mx-auto bg-white rounded-lg border border-[#E8E2D7] py-10 text-center space-y-3">
                    <h2 className="font-editorial text-xl text-black">We couldn't load the profiles</h2>
                    <p className="text-xs text-[#635A50]">Please try again in a moment.</p>
                    <Button asChild variant="outline">
                        <Link href={buildDirectoryHref(params)}>Try again</Link>
                    </Button>
                </div>
            </section>
        );
    }

    const {profiles, total, pageCount} = result;

    return (
        <section id="community-directory" className={`${SECTION_CLASS} scroll-mt-20`}>
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="space-y-1.5 max-w-2xl pb-5 border-b border-[#E8E2D7]">
                    <span className="text-primary text-xs font-bold uppercase tracking-wider">{community.label} · guest directory</span>
                    <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-black">
                        {community.directoryHeading}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#635A50] leading-relaxed">
                        {community.directorySubheading}
                    </p>
                </div>

                <CommunityFilters
                    params={params}
                    communityLabel={community.label}
                    total={total}
                />

                {profiles.length === 0 ? (
                    <div className="bg-white rounded-lg border border-[#E8E2D7] p-10 text-center space-y-3">
                        <Users className="w-9 h-9 text-primary mx-auto opacity-80"/>
                        <h3 className="font-editorial text-xl font-medium text-black">
                            No {community.label} proposals match these filters
                        </h3>
                        <p className="text-xs text-[#635A50] max-w-md mx-auto leading-relaxed">
                            Broaden the age range, province or education level to see more proposals in this community.
                        </p>
                        <Button asChild variant="outline">
                            <Link href={buildDirectoryHref({community: params.community})} scroll={false}>
                                Reset all filters
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {profiles.map((profile) => (
                            <PublicProfileCard key={profile.reference} profile={profile}/>
                        ))}
                    </div>
                )}

                <DirectoryPagination params={params} pageCount={pageCount}/>
            </div>
        </section>
    );
};