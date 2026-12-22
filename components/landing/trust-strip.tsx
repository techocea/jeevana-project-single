import {Lock, ShieldCheck, Users} from "lucide-react";

const POINTS = [
    {
        icon: ShieldCheck,
        title: "Reviewed before publication",
        description:
            "Every proposal is reviewed by our team before it goes live, and profiles with a checked National Identity Card carry a Verified seal.",
    },
    {
        icon: Lock,
        title: "Initials-only guest view",
        description:
            "Guests see initials, a reference number and limited details. Portraits, full names and contacts stay hidden.",
    },
    {
        icon: Users,
        title: "Guardian-guided introductions",
        description:
            "Sign in as a member to view permitted photos and send respectful introductions, managed by candidates or parents.",
    },
];

export const TrustStrip = () => (
    <section aria-label="How we protect members" className="bg-white border-b border-[#E8E2D7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {POINTS.map(({icon: Icon, title, description}, index) => (
                <div
                    key={title}
                    className={`space-y-1.5 ${index > 0 ? "md:border-l md:border-[#E8E2D7] md:pl-8" : ""}`}
                >
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-[#1E1B18]">
                        <Icon className="w-4 h-4 text-primary shrink-0"/>
                        {`0${index + 1}. ${title}`}
                    </h2>
                    <p className="text-xs text-[#635A50] leading-relaxed">{description}</p>
                </div>
            ))}
        </div>
    </section>
);