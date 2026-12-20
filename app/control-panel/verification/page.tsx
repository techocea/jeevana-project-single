import TitleHeader from "@/components/dashboard/title-header";
import {eq, and, desc} from "drizzle-orm";
import {profiles, verifications} from "@/drizzle/schema";
import {db} from "@/lib/db";
import {VerificationTable, columns} from "./columns";
import {VerificationStatusTypes} from "@/types";
import {DataTable} from "./data-table";
import {Separator} from "@/components/ui/separator";
import ReviewTabs from "@/app/control-panel/reviews/review-tabs";

export const dynamic = "force-dynamic";

interface PageProps {
    searchParams: Promise<{ status?: string }>;
}

export default async function VerificationPage({searchParams}: PageProps) {
    const resolvedParams = await searchParams;
    const currentStatus = resolvedParams.status || "all";

    const filters =
        currentStatus !== "all"
            ? [eq(verifications.status, currentStatus as VerificationStatusTypes)]
            : [];

    const data = await db
        .select({
            id: verifications.id,
            profileId: profiles.profileID,
            fullName: profiles.fullName,
            dob: profiles.dob,
            idNumber: verifications.idNumber,
            status: verifications.status,
            createdAt: verifications.createdAt,
        })
        .from(verifications)
        .leftJoin(profiles, eq(verifications.profileId, profiles.id))
        .where(filters.length > 0 ? and(...filters) : undefined)
        .orderBy(desc(verifications.createdAt));

    const sanitizedData: VerificationTable[] = (data ?? []).map((row) => ({
        id: row.id,
        profileId: row.profileId ?? "N/A",
        fullName: row.fullName ?? "N/A",
        dob: row.dob ?? null,
        idNumber: row.idNumber ?? "N/A",
        status: (row.status ?? "pending") as VerificationStatusTypes,
        createdAt: row.createdAt ? new Date(row.createdAt) : null,
    }));

    // console.log("sanitizedData:", sanitizedData);

    return (
        <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 md:gap-6">
                    <div className="flex items-end justify-between w-full">
                        <TitleHeader
                            isGreeting={false}
                            title="Government NIC Verification Queue"
                            description="Compliance inspection of National Identity Cards."
                        />
                        <span className={"text-xs text-muted-foreground"}>{sanitizedData.length} total records</span>
                    </div>

                    <Separator/>

                    <div>
                        <DataTable
                            columns={columns}
                            data={sanitizedData}
                            toolbarFilters={
                                <ReviewTabs currentStatus={currentStatus}/>
                            }
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}