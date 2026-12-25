"use client";

import {useState, type ReactNode} from "react";
import {useRouter} from "next/navigation";
import {SlidersHorizontal} from "lucide-react";
import {Button} from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {Label} from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {GROUPS_PROFESSIONS, MOTHER_TONGUES} from "@/lib/constants";
import {COMMUNITIES, COMMUNITY_ORDER} from "@/lib/landing/communities";
import {AGE_RANGES, GENDER_OPTIONS} from "@/lib/landing/directory-params";
import {EDUCATION_LEVELS, MARITAL_STATUSES} from "@/lib/landing/filter-options";
import {toTitleCase} from "@/lib/landing/format";
import {
    buildProfilesHref,
    countActiveFilters,
    getCastesFor,
    type CommunityFilter,
    type ProfileFilters,
} from "@/lib/profiles/profile-filters";

const ALL = "all";

interface FilterFieldProps {
    id: string;
    label: string;
    value: string | undefined;
    allLabel: string;
    onChange: (value: string | undefined) => void;
    children: ReactNode;
}

const FilterField = ({id, label, value, allLabel, onChange, children}: FilterFieldProps) => (
    <div className="space-y-1.5">
        <Label htmlFor={id} className="text-xs font-medium text-[#635A50]">
            {label}
        </Label>
        <Select value={value ?? ALL} onValueChange={(next) => onChange(next === ALL ? undefined : next)}>
            <SelectTrigger id={id} className="w-full bg-[#FAF8F5] border-[#D6CDBC]">
                <SelectValue/>
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL}>{allLabel}</SelectItem>
                {children}
            </SelectContent>
        </Select>
    </div>
);

export const ProfileFilterDialog = ({filters}: {filters: ProfileFilters}) => {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState<ProfileFilters>(filters);

    const activeCount = countActiveFilters(filters);
    const castes = getCastesFor(draft.community);

    const update = <K extends keyof ProfileFilters>(key: K, value: ProfileFilters[K]) =>
        setDraft((current) => ({...current, [key]: value}));

    const handleOpenChange = (next: boolean) => {
        if (next) setDraft(filters);
        setOpen(next);
    };

    const handleApply = () => {
        router.push(buildProfilesHref({...draft, page: 1}), {scroll: false});
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button type="button" variant="outline" className="rounded-full">
                    <SlidersHorizontal/>
                    Filters
                    {activeCount > 0 && (
                        <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-white">
                            {activeCount}
                        </span>
                    )}
                </Button>
            </DialogTrigger>

            <DialogContent className="flex max-h-[90dvh] max-w-xl flex-col gap-0 p-0">
                <DialogHeader className="border-b border-[#E8E2D7] px-5 py-4 text-left sm:px-6">
                    <DialogTitle className="font-editorial text-xl">Filter profiles</DialogTitle>
                    <DialogDescription className="text-xs">
                        Choose what matters to you, then apply.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 gap-4 overflow-y-auto px-5 py-5 sm:grid-cols-2 sm:px-6">
                    <FilterField
                        id="dialog-community"
                        label="Community"
                        value={draft.community === "all" ? undefined : draft.community}
                        allLabel="All communities"
                        onChange={(value) =>
                            setDraft((current) => ({
                                ...current,
                                community: (value ?? "all") as CommunityFilter,
                                caste: undefined,
                            }))
                        }
                    >
                        {COMMUNITY_ORDER.map((id) => (
                            <SelectItem key={id} value={id}>
                                {COMMUNITIES[id].label}
                            </SelectItem>
                        ))}
                    </FilterField>

                    <FilterField
                        id="dialog-gender"
                        label="Looking for"
                        value={draft.gender}
                        allLabel="Brides & grooms"
                        onChange={(value) => update("gender", value as ProfileFilters["gender"])}
                    >
                        {GENDER_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </FilterField>

                    <FilterField
                        id="dialog-age"
                        label="Age range"
                        value={draft.age}
                        allLabel="All ages"
                        onChange={(value) => update("age", value as ProfileFilters["age"])}
                    >
                        {AGE_RANGES.map((range) => (
                            <SelectItem key={range.value} value={range.value}>
                                {range.label}
                            </SelectItem>
                        ))}
                    </FilterField>

                    <FilterField
                        id="dialog-marital"
                        label="Marital status"
                        value={draft.marital}
                        allLabel="All marital statuses"
                        onChange={(value) => update("marital", value as ProfileFilters["marital"])}
                    >
                        {MARITAL_STATUSES.map((status) => (
                            <SelectItem key={status} value={status}>
                                {toTitleCase(status)}
                            </SelectItem>
                        ))}
                    </FilterField>

                    <FilterField
                        id="dialog-education"
                        label="Education level"
                        value={draft.education}
                        allLabel="All education levels"
                        onChange={(value) => update("education", value as ProfileFilters["education"])}
                    >
                        {EDUCATION_LEVELS.map((level) => (
                            <SelectItem key={level} value={level}>
                                {level}
                            </SelectItem>
                        ))}
                    </FilterField>

                    <FilterField
                        id="dialog-profession"
                        label="Profession"
                        value={draft.profession}
                        allLabel="All professions"
                        onChange={(value) => update("profession", value)}
                    >
                        {GROUPS_PROFESSIONS.map((group) => (
                            <SelectGroup key={group.category}>
                                <SelectLabel>{toTitleCase(group.category.toLowerCase())}</SelectLabel>
                                {group.roles.map((role) => (
                                    <SelectItem key={role} value={role}>
                                        {role}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        ))}
                    </FilterField>

                    {castes.length > 0 && (
                        <FilterField
                            id="dialog-caste"
                            label="Caste / denomination"
                            value={draft.caste}
                            allLabel="Any"
                            onChange={(value) => update("caste", value)}
                        >
                            {castes.map((caste) => (
                                <SelectItem key={caste} value={caste}>
                                    {caste}
                                </SelectItem>
                            ))}
                        </FilterField>
                    )}

                    <FilterField
                        id="dialog-tongue"
                        label="Mother tongue"
                        value={draft.motherTongue}
                        allLabel="Any language"
                        onChange={(value) => update("motherTongue", value)}
                    >
                        {MOTHER_TONGUES.map((tongue: string) => (
                            <SelectItem key={tongue} value={tongue}>
                                {tongue}
                            </SelectItem>
                        ))}
                    </FilterField>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[#E8E2D7] bg-[#FAF8F5] px-5 py-4 sm:px-6">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setDraft({community: draft.community, page: 1})}
                    >
                        Clear all
                    </Button>
                    <Button type="button" onClick={handleApply}>
                        Apply filters
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};