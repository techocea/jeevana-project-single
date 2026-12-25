import Link from "next/link";
import {ArrowRight, Users} from "lucide-react";
import {Button} from "@/components/ui/button";
import {COMMUNITIES, type CommunityId} from "@/lib/landing/communities";
import {getFeaturedProfiles} from "@/lib/landing/public-profiles";
import {PublicProfileCard} from "./public-profile-card";
import {ProfileCarousel} from "./profile-carousel";

const SECTION_CLASS = "py-10 px-6 lg:py-20 bg-background scroll-mt-20";

export const CommunityDirectory = async ({community}: {community: CommunityId}) => {
    const config = COMMUNITIES[community];
    const viewAllHref = `/profiles?community=${community}`;

    const profiles = await getFeaturedProfiles(community).catch((error) => {
        console.error("[LANDING_FEATURED_ERROR]:", error);
        return null;
    });

    return (
        <section id="community-directory" className={SECTION_CLASS}>
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                        <span className="text-sm pb-4 text-primary font-bold uppercase tracking-wider">{config.label} · verified profiles</span>
                        <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-black">
                            {config.directoryHeading}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#635A50] leading-relaxed">
                            {config.directorySubheading}
                        </p>
                    </div>
                    <Link
                        href={viewAllHref}
                        className="hidden sm:inline-flex items-center gap-2 text-primary tracking-wider border-b border-primary uppercase text-sm shrink-0"
                    >
                        View all profiles
                        <ArrowRight className="w-4 h-4"/>
                    </Link>
                </div>

                {profiles === null ? (
                    <div className="bg-white rounded-lg border border-[#E8E2D7] p-10 text-center space-y-3">
                        <h3 className="font-editorial text-xl text-black">We couldn&apos;t load the profiles</h3>
                        <p className="text-xs text-[#635A50]">Please try again in a moment.</p>
                    </div>
                ) : profiles.length === 0 ? (
                    <div className="bg-white rounded-lg border border-[#E8E2D7] p-10 text-center space-y-3">
                        <Users className="w-9 h-9 text-primary mx-auto opacity-80"/>
                        <h3 className="font-editorial text-xl font-medium text-black">
                            No verified profiles yet
                        </h3>
                        <div className="flex flex-wrap justify-center gap-3 pt-1">
                            <Button asChild variant="outline">
                                <Link href={viewAllHref}>View all profiles</Link>
                            </Button>
                            <Button asChild>
                                <Link href="/auth?mode=register">Register your proposal</Link>
                            </Button>
                        </div>
                    </div>
                ) : (
                    <ProfileCarousel label={`${config.label} verified profiles`}>
                        {profiles.map((profile) => (
                            <div
                                key={profile.reference}
                                className="flex snap-start shrink-0 basis-[85%] sm:basis-[calc(50%-0.625rem)] lg:basis-[calc(33.333%-0.84rem)]"
                            >
                                <PublicProfileCard profile={profile}/>
                            </div>
                        ))}
                    </ProfileCarousel>
                )}

                <div className="sm:hidden">
                    <Button asChild variant="outline" className="w-full">
                        <Link href={viewAllHref}>
                            View all profiles
                            <ArrowRight/>
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
};