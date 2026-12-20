import {eq} from "drizzle-orm";
import {db} from "@/lib/db";
import {profiles, verifications} from "@/drizzle/schema";

export type NicStatus = "not_submitted" | "pending" | "verified" | "rejected";

export async function getMyNicVerification(userId: string) {
    const [row] = await db
        .select({
            status: verifications.status,
            rejectionReason: verifications.rejectionReason,
        })
        .from(profiles)
        .leftJoin(verifications, eq(verifications.profileId, profiles.id))
        .where(eq(profiles.userId, userId))
        .limit(1);

    return {
        status: (row?.status ?? "not_submitted") as NicStatus,
        rejectionReason: row?.rejectionReason ?? null,
    };
}