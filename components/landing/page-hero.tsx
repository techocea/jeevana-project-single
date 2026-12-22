import {Badge} from "@/components/ui/badge";

interface PageHeroProps {
    kicker: string;
    title: string;
    description: string;
}

export const PageHero = ({kicker, title, description}: PageHeroProps) => (
    <section className="relative overflow-hidden bg-neutral-950">
        <div
            className="absolute inset-0 bg-gradient-to-br from-[#3B2A0F] via-[#2A2118] to-neutral-950"
            aria-hidden="true"
        />
        <div className="relative max-w-5xl mx-auto px-6 pt-32 pb-12 sm:pt-40 lg:pb-20 space-y-5">
            <Badge variant="tagline" className="tracking-widest">{kicker}</Badge>
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight leading-[1.15] text-white max-w-3xl [text-wrap:balance]">
                {title}
            </h1>
            <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">{description}</p>
        </div>
    </section>
);