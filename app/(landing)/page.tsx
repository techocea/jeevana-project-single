import Image from "next/image";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import CTA from "@/components/landing/call-to-action";
import {CommunityHero} from "@/components/landing/community-hero";
import {getCommunityCounts} from "@/lib/landing/public-profiles";
import {parseDirectoryParams, type RawSearchParams} from "@/lib/landing/directory-params";
import {Suspense} from "react";
import {TrustStrip} from "@/components/landing/trust-strip";
import {CommunityDirectory} from "@/components/landing/community-directory";
import {FAQS} from "@/lib/constants";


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
                key={JSON.stringify(params)}
                fallback={
                    <section id="community-directory" className="py-10 px-4 sm:px-6 lg:py-20 bg-background">
                        <div className="mx-auto h-96 max-w-7xl animate-pulse rounded-lg bg-muted"/>
                    </section>
                }
            >
                <CommunityDirectory params={params}/>
            </Suspense>

            <CTA/>
            <section className="py-10 px-6 lg:p-20 bg-white">
                <div className="flex flex-col items-center justify-center">
                    <div className="flex flex-col text-center gap-4">
                        <span className="tagline">inquiries</span>
                        <h3 className="text-black capitalize">curated questions</h3>
                    </div>

                    <div className="w-full max-w-3xl mt-10">
                        <Accordion type="single" collapsible>
                            {FAQS.map((item, idx) => (
                                <AccordionItem key={idx} value={`faq-${idx}`}>
                                    <AccordionTrigger>{item.question}</AccordionTrigger>
                                    <AccordionContent className="px-4 h-auto">
                                        <p className="text-sm">{item.answer}</p>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </div>
            </section>
        </main>
    );
}
