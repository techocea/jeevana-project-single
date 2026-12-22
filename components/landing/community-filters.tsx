"use client";

import {useTransition} from "react";
import Link from "next/link";
import {useRouter, useSearchParams} from "next/navigation";
import {Lock, RotateCcw, SlidersHorizontal} from "lucide-react";
import {Label} from "@/components/ui/label";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {
  AGE_RANGES,
  GENDER_OPTIONS,
  buildDirectoryHref,
  type DirectoryParams,
} from "@/lib/landing/directory-params";
import {EDUCATION_LEVELS, MARITAL_STATUSES} from "@/lib/landing/filter-options";
import {toTitleCase} from "@/lib/landing/format";

const ALL = "all";

type FilterKey = "gender" | "age" | "education" | "marital";

interface FilterSelectProps {
  id: string;
  label: string;
  value: string | undefined;
  allLabel: string;
  options: {value: string; label: string}[];
  disabled: boolean;
  onChange: (value: string) => void;
}

const FilterSelect = ({id, label, value, allLabel, options, disabled, onChange}: FilterSelectProps) => (
    <div className="space-y-1">
      <Label htmlFor={id} className="text-[11px] font-medium text-[#635A50]">
        {label}
      </Label>
      <Select value={value ?? ALL} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id={id} className="w-full bg-[#FAF8F5] border-[#D6CDBC] text-xs">
          <SelectValue/>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{allLabel}</SelectItem>
          {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
);

interface CommunityFiltersProps {
  params: DirectoryParams;
  communityLabel: string;
  total: number;
}

export const CommunityFilters = ({params, communityLabel, total}: CommunityFiltersProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const hasActiveFilters = Boolean(params.gender || params.age || params.education || params.marital);

  const update = (key: FilterKey, value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (value === ALL) next.delete(key);
    else next.set(key, value);
    next.delete("page");

    startTransition(() => {
      router.replace(`/?${next.toString()}`, {scroll: false});
    });
  };

  return (
      <div
          aria-busy={isPending}
          className="bg-white rounded-lg border border-[#E8E2D7] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1B18]">
            <SlidersHorizontal className="w-4 h-4 text-primary"/>
            <span>Filter {communityLabel} proposals</span>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#635A50] tabular-nums">
                    <span>
                        {isPending ? "Updating…" : `${total} ${total === 1 ? "profile" : "profiles"} found`}
                    </span>
            {hasActiveFilters && (
                <Link
                    href={buildDirectoryHref({community: params.community})}
                    scroll={false}
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5"/>
                  Reset filters
                </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <FilterSelect
              id="filter-gender"
              label="Looking for"
              value={params.gender}
              allLabel="Brides & grooms"
              options={GENDER_OPTIONS.map(({value, label}) => ({value, label}))}
              disabled={isPending}
              onChange={(value) => update("gender", value)}
          />
          <FilterSelect
              id="filter-age"
              label="Age range"
              value={params.age}
              allLabel="All ages"
              options={AGE_RANGES.map(({value, label}) => ({value, label}))}
              disabled={isPending}
              onChange={(value) => update("age", value)}
          />
          <FilterSelect
              id="filter-education"
              label="Education level"
              value={params.education}
              allLabel="All education levels"
              options={EDUCATION_LEVELS.map((value) => ({value, label: value}))}
              disabled={isPending}
              onChange={(value) => update("education", value)}
          />
          <FilterSelect
              id="filter-marital"
              label="Marital status"
              value={params.marital}
              allLabel="All marital statuses"
              options={MARITAL_STATUSES.map((value) => ({value, label: toTitleCase(value)}))}
              disabled={isPending}
              onChange={(value) => update("marital", value)}
          />
        </div>

        <div className="pt-3 border-t border-[#F2ECE3] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#635A50]">
                <span className="flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-primary shrink-0"/>
                    Guest view hides portraits, full names, phone numbers and addresses.
                </span>
          <Link href="/auth?mode=login" className="font-semibold text-primary hover:underline">
            Sign in for full member access
          </Link>
        </div>
      </div>
  );
};