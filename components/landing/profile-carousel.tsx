"use client";

import {useRef, type ReactNode} from "react";
import {ChevronLeft, ChevronRight} from "lucide-react";
import {Button} from "@/components/ui/button";

interface ProfileCarouselProps {
    label: string;
    children: ReactNode;
}

export const ProfileCarousel = ({label, children}: ProfileCarouselProps) => {
    const trackRef = useRef<HTMLDivElement>(null);

    const scrollByPage = (direction: 1 | -1) => {
        const track = trackRef.current;
        if (!track) return;
        track.scrollBy({left: direction * track.clientWidth * 0.9, behavior: "smooth"});
    };

    return (
        <div role="region" aria-roledescription="carousel" aria-label={label}>
            <div
                ref={trackRef}
                className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
                {children}
            </div>
            <div className="flex justify-end gap-2 mt-4">
                <Button type="button" variant="outline" size="icon" onClick={() => scrollByPage(-1)} aria-label="Previous profiles">
                    <ChevronLeft/>
                </Button>
                <Button type="button" variant="outline" size="icon" onClick={() => scrollByPage(1)} aria-label="Next profiles">
                    <ChevronRight/>
                </Button>
            </div>
        </div>
    );
};