import Link from "next/link";
import {ChevronLeft, ChevronRight} from "lucide-react";
import {Button} from "@/components/ui/button";
import {buildDirectoryHref, type DirectoryParams} from "@/lib/landing/directory-params";

interface DirectoryPaginationProps {
    params: DirectoryParams;
    pageCount: number;
}

export const DirectoryPagination = ({params, pageCount}: DirectoryPaginationProps) => {
    if (pageCount <= 1) return null;

    const hasPrevious = params.page > 1;
    const hasNext = params.page < pageCount;

    return (
        <nav aria-label="Directory pages" className="flex items-center justify-center gap-4 pt-2">
            {hasPrevious ? (
                <Button asChild variant="outline" size="sm">
                    <Link href={buildDirectoryHref({...params, page: params.page - 1})} scroll={false}>
                        <ChevronLeft/> Previous
                    </Link>
                </Button>
            ) : (
                <Button variant="outline" size="sm" disabled>
                    <ChevronLeft/> Previous
                </Button>
            )}

            <span className="text-xs text-[#635A50] tabular-nums">
                Page {params.page} of {pageCount}
            </span>

            {hasNext ? (
                <Button asChild variant="outline" size="sm">
                    <Link href={buildDirectoryHref({...params, page: params.page - 1})} scroll={false}>
                        Next <ChevronRight/>
                    </Link>
                </Button>
            ) : (
                <Button variant="outline" size="sm" disabled>
                    Next <ChevronRight/>
                </Button>
            )}
        </nav>
    );
};