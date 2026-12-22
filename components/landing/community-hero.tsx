import Link from "next/link";
import Image from "next/image";
import {ArrowRight, ChevronDown} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {COMMUNITIES, COMMUNITY_ORDER, type CommunityId} from "@/lib/landing/communities";
import {buildDirectoryHref} from "@/lib/landing/directory-params";
import {ScrollToDirectoryButton} from "@/components/landing/scroll-to-directory-button";

interface CommunityHeroProps {
    activeId: CommunityId;
    counts: Record<CommunityId, number> | null;
}

export const CommunityHero = ({activeId, counts}: CommunityHeroProps) => {
    const active = COMMUNITIES[activeId];
    const total = counts ? Object.values(counts).reduce((sum, value) => sum + value, 0) : null;

    return (
        <section
            className="relative min-h-[100dvh] w-full flex flex-col justify-start pb-10 px-4 sm:px-6 bg-neutral-950">
            <div
                className="absolute inset-0"
                style={{backgroundImage: `linear-gradient(135deg, ${active.gradientFrom}, ${active.gradientTo})`}}
                aria-hidden="true"
            />
            {active.bannerImage && (
                <Image
                    key={active.id}
                    src={active.bannerImage}
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-center opacity-70"
                />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/50 to-neutral-950 z-10"/>
            <div className="h-28 sm:h-36 w-full shrink-0 z-20"/>

            <div
                key={active.id}
                className="relative z-20 w-full max-w-5xl mx-auto px-4 sm:px-6 flex flex-col items-center justify-center flex-1 gap-4 sm:gap-6 text-center animate-in fade-in duration-300"
            >
                <Badge variant="tagline" className="tracking-widest">{active.heroKicker}</Badge>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-3xl leading-[1.15]">
                    {active.heroHeadline}
                </h1>
                <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
                    {active.heroDescription}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <Button asChild size="lg">
                        <Link href="/auth?mode=register">Register your proposal</Link>
                    </Button>
                    <ScrollToDirectoryButton label={`Browse ${active.label} profiles`}/>
                </div>
            </div>

            <div className="relative z-20 max-w-7xl w-full mx-auto mt-8 mb-4 pt-8 border-t border-white/15">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 mb-3.5">
        <span className="text-xs font-medium text-[#D8D0C2]">
            Select a community to dynamically update this page and explore verified profiles
        </span>
                    {total !== null && (
                        <span className="text-xs text-[#C5B8A5] tabular-nums">
                {COMMUNITY_ORDER.length} Communities · {total} Publicly Screened {total === 1 ? "Proposal" : "Proposals"}
            </span>
                    )}
                </div>

                <nav aria-label="Browse by community">
                    <ul className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {COMMUNITY_ORDER.map((id) => {
                            const community = COMMUNITIES[id];
                            const isActive = id === activeId;
                            const count = counts?.[id];

                            return (
                                <li
                                    key={id}
                                    className="w-[78%] shrink-0 snap-start sm:w-auto sm:shrink"
                                >
                                    <Link
                                        href={buildDirectoryHref({community: id})}
                                        scroll={false}
                                        aria-current={isActive ? "page" : undefined}
                                        className={`group block h-full rounded-lg border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7D4AF] ${
                                            isActive
                                                ? "bg-[#FAF8F5] text-[#1E1B18] border-[#8E6516] shadow-md"
                                                : "bg-[#26211C]/90 hover:bg-[#312A24] text-[#FAF8F5] border-white/15 hover:border-white/30"
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div
                                                    className={`font-editorial text-lg font-semibold leading-snug ${
                                                        isActive ? "text-[#1E1B18]" : "text-[#FAF8F5]"
                                                    }`}
                                                >
                                                    {community.label}
                                                </div>
                                                <p
                                                    className={`text-xs mt-1 leading-snug ${
                                                        isActive ? "text-[#635A50]" : "text-[#C8BFB0]"
                                                    }`}
                                                >
                                                    {community.tradition}
                                                </p>
                                            </div>
                                            <ArrowRight
                                                className={`w-4 h-4 shrink-0 mt-1 transition-transform duration-150 ${
                                                    isActive
                                                        ? "text-[#8E6516] translate-x-0.5"
                                                        : "text-[#A69C8D] group-hover:translate-x-0.5 group-hover:text-white"
                                                }`}
                                            />
                                        </div>

                                        <div
                                            className={`mt-3 pt-2.5 border-t flex items-center justify-between text-[11px] tabular-nums ${
                                                isActive
                                                    ? "border-[#E8E2D7] text-[#8E6516] font-semibold"
                                                    : "border-white/10 text-[#D8D0C2]"
                                            }`}
                                        >
                            <span>
                                {count !== undefined
                                    ? `${count} verified ${count === 1 ? "profile" : "profiles"}`
                                    : ""}
                            </span>
                                            <span>{isActive ? "Viewing" : "Explore"}</span>
                                        </div>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

            </div>

            <div className="relative z-20 flex flex-col items-center justify-center mt-auto">
                <p className="uppercase text-[10px] sm:text-xs text-white/60 font-semibold tracking-widest">
                    scroll to explore
                </p>
                <ChevronDown size={20} className="animate-bounce text-white/60"/>
            </div>
        </section>
    );
};
