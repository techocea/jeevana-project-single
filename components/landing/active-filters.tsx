import Link from "next/link";
import {X} from "lucide-react";
import {AGE_RANGES, GENDER_OPTIONS} from "@/lib/landing/directory-params";
import {toTitleCase} from "@/lib/landing/format";
import {buildProfilesHref, countActiveFilters, type ProfileFilters} from "@/lib/profiles/profile-filters";

export const ActiveFilters = ({filters}: {filters: ProfileFilters}) => {
    if (countActiveFilters(filters) === 0) return null;

    const without = (patch: Partial<ProfileFilters>) => buildProfilesHref({...filters, ...patch, page: 1});

    const chips: {key: string; label: string; href: string}[] = [];
    if (filters.gender) {
        chips.push({
            key: "gender",
            label: GENDER_OPTIONS.find((option) => option.value === filters.gender)?.label ?? filters.gender,
            href: without({gender: undefined}),
        });
    }
    if (filters.age) {
        chips.push({
            key: "age",
            label: AGE_RANGES.find((range) => range.value === filters.age)?.label ?? filters.age,
            href: without({age: undefined}),
        });
    }
    if (filters.marital) {
        chips.push({key: "marital", label: toTitleCase(filters.marital), href: without({marital: undefined})});
    }
    if (filters.education) {
        chips.push({key: "education", label: filters.education, href: without({education: undefined})});
    }
    if (filters.profession) {
        chips.push({key: "profession", label: filters.profession, href: without({profession: undefined})});
    }
    if (filters.caste) {
        chips.push({key: "caste", label: filters.caste, href: without({caste: undefined})});
    }
    if (filters.motherTongue) {
        chips.push({key: "tongue", label: filters.motherTongue, href: without({motherTongue: undefined})});
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
                <Link
                    key={chip.key}
                    href={chip.href}
                    scroll={false}
                    aria-label={`Remove filter ${chip.label}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CDBC] bg-white px-3 py-1 text-xs text-[#2C2621] hover:border-primary"
                >
                    {chip.label}
                    <X className="h-3 w-3 text-[#7A7065]"/>
                </Link>
            ))}
            <Link
                href={buildProfilesHref({community: filters.community})}
                scroll={false}
                className="text-xs font-medium text-primary hover:underline"
            >
                Clear all
            </Link>
        </div>
    );
};