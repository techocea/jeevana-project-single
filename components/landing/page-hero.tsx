import Image from "next/image";
import { Badge } from "@/components/ui/badge";

interface PageHeroProps {
    kicker: string;
    title: string;
    description: string;
    imageSrc?: string;
    imageAlt?: string;
}

export const PageHero = ({
                             kicker,
                             title,
                             description,
                             imageSrc,
                             imageAlt = "",
                         }: PageHeroProps) => (
    <section className="relative overflow-hidden min-h-[90dvh] bg-neutral-950">
        {imageSrc && (
            <Image
                src={imageSrc}
                alt={imageAlt}
                fill
                priority
                sizes="100vw"
                className="object-cover object-center opacity-55"
            />
        )}
        <div
            className={
                imageSrc
                    ? "absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/65 to-neutral-950/30"
                    : "absolute inset-0 bg-gradient-to-br from-[#3B2A0F] via-[#2A2118] to-neutral-950"
            }
            aria-hidden="true"
        />
        <div className="relative w-full max-w-5xl mx-auto px-6 pt-40 pb-14 sm:pt-44 sm:pb-20 lg:pt-48 lg:pb-24 space-y-4">
            <Badge variant="tagline" className="tracking-widest">
                {kicker}
            </Badge>
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight leading-[1.15] text-white max-w-3xl [text-wrap:balance]">
                {title}
            </h1>
            <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
                {description}
            </p>
        </div>
    </section>
);

