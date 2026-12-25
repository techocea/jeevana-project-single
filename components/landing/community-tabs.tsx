import Link from "next/link";
import {COMMUNITIES, COMMUNITY_ORDER} from "@/lib/landing/communities";
import {buildProfilesHref, type ProfileFilters} from "@/lib/profiles/profile-filters";

export const CommunityTabs = ({filters}: {filters: ProfileFilters}) => {
    const tabs = [
        {id: "all" as const, label: "All"},
        ...COMMUNITY_ORDER.map((id) => ({id, label: COMMUNITIES[id].label})),
    ];

    return (
        <nav
            aria-label="Filter by community"
            className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
            <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
                {tabs.map((tab) => {
                    const isActive = filters.community === tab.id;
                    return (
                        <li key={tab.id}>
                            <Link
                                href={buildProfilesHref({...filters, community: tab.id, caste: undefined, page: 1})}
                                scroll={false}
                                aria-current={isActive ? "page" : undefined}
                                className={`inline-flex rounded-full border px-4 py-1.5 text-sm transition-colors whitespace-nowrap ${
                                    isActive
                                        ? "border-primary bg-primary text-white"
                                        : "border-[#D6CDBC] bg-white text-[#4A423A] hover:border-primary hover:text-primary"
                                }`}
                            >
                                {tab.label}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
};