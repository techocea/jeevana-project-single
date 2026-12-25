import Link from "next/link";
import {ChevronLeft, ChevronRight} from "lucide-react";
import {Button} from "@/components/ui/button";
import {buildProfilesHref, type ProfileFilters} from "@/lib/profiles/profile-filters";

function getPageItems(current: number, total: number): (number | "ellipsis")[] {
    if (total <= 7) return Array.from({length: total}, (_, index) => index + 1);

    const items: (number | "ellipsis")[] = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) items.push("ellipsis");
    for (let page = start; page <= end; page++) items.push(page);
    if (end < total - 1) items.push("ellipsis");
    items.push(total);

    return items;
}

export const ProfilesPagination = ({filters, pageCount}: {filters: ProfileFilters; pageCount: number}) => {
    if (pageCount <= 1) return null;

    const hrefFor = (page: number) => buildProfilesHref({...filters, page});
    const hasPrevious = filters.page > 1;
    const hasNext = filters.page < pageCount;

    return (
        <nav aria-label="Profile pages" className="flex items-center justify-center gap-2 pt-4">
            {hasPrevious ? (
                <Button asChild variant="outline" size="icon" className="rounded-full">
                    <Link href={hrefFor(filters.page - 1)} aria-label="Previous page">
                        <ChevronLeft/>
                    </Link>
                </Button>
            ) : (
                <Button variant="outline" size="icon" className="rounded-full" disabled aria-label="Previous page">
                    <ChevronLeft/>
                </Button>
            )}

            <span className="px-3 text-xs text-[#635A50] tabular-nums sm:hidden">
                Page {filters.page} of {pageCount}
            </span>

            <ul className="hidden items-center gap-1.5 sm:flex">
                {getPageItems(filters.page, pageCount).map((item, index) =>
                    item === "ellipsis" ? (
                        <li key={`ellipsis-${index}`} aria-hidden="true" className="px-1 text-[#7A7065]">
                            …
                        </li>
                    ) : (
                        <li key={item}>
                            <Link
                                href={hrefFor(item)}
                                aria-current={item === filters.page ? "page" : undefined}
                                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-full border px-3 text-sm tabular-nums transition-colors ${
                                    item === filters.page
                                        ? "border-primary bg-primary text-white"
                                        : "border-[#D6CDBC] bg-white text-[#4A423A] hover:border-primary hover:text-primary"
                                }`}
                            >
                                {item}
                            </Link>
                        </li>
                    ),
                )}
            </ul>

            {hasNext ? (
                <Button asChild variant="outline" size="icon" className="rounded-full">
                    <Link href={hrefFor(filters.page + 1)} aria-label="Next page">
                        <ChevronRight/>
                    </Link>
                </Button>
            ) : (
                <Button variant="outline" size="icon" className="rounded-full" disabled aria-label="Next page">
                    <ChevronRight/>
                </Button>
            )}
        </nav>
    );
};