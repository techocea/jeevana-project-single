import CTA from "@/components/landing/call-to-action";
import {CommunityHero} from "@/components/landing/community-hero";
import {getCommunityCounts} from "@/lib/landing/public-profiles";
import {parseDirectoryParams, type RawSearchParams} from "@/lib/landing/directory-params";
import {Suspense} from "react";
import {TrustStrip} from "@/components/landing/trust-strip";
import {CommunityDirectory} from "@/components/landing/community-directory";
import {FAQ} from "@/components/landing/FAQ";


export default async function  Home({
                                  searchParams,
                              }: {
    searchParams: Promise<RawSearchParams>;
}) {
    const params = parseDirectoryParams(await searchParams);
    const counts = await getCommunityCounts().catch((error) => {
        console.error("[LANDING_COMMUNITY_COUNTS_ERROR]:", error);
        return null;
    });

    return (
        <main className="w-full h-full">
            <CommunityHero activeId={params.community} counts={counts}/>

            <TrustStrip/>

            <Suspense
                key={params.community}
                fallback={
                    <section id="community-directory" className="py-10 px-6 lg:py-20 bg-background">
                        <div className="mx-auto h-96 max-w-5xl animate-pulse rounded-lg bg-muted"/>
                    </section>
                }
            >
                <CommunityDirectory community={params.community}/>
            </Suspense>

            <CTA/>
            <section className="py-10 px-6 lg:py-16 bg-white border-t border-[#E8E2D7]">
                <FAQ/>
            </section>
        </main>
    );
}
