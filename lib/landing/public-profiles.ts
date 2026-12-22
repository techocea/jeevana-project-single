import {and, count, desc, eq, gt, inArray, lte, sql, type AnyColumn, type SQL} from "drizzle-orm";
import {db} from "@/lib/db";
import {profiles, users, verifications} from "@/drizzle/schema";
import {
    AGE_RANGES,
    PAGE_SIZE,
    type DirectoryParams,
} from "./directory-params";
import {COMMUNITIES, COMMUNITY_ORDER, type CommunityConfig, type CommunityId} from "./communities";

export interface PublicProfile {
    reference: string;
    initials: string;
    gender: string | null;
    age: number | null;
    heightCm: number | null;
    maritalStatus: string | null;
    caste: string | null;
    educationLevel: string | null;
    educationDetail: string | null;
    profession: string | null;
    province: string | null;
    excerpt: string;
    nicVerified: boolean;
    phoneVerified: boolean;
}

function toInitials(fullName: string | null) {
    const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "—";
    return `${parts.slice(0, 3).map((part) => Array.from(part)[0].toUpperCase()).join(".")}.`;
}

function toAge(dob: Date | string | null) {
    if (!dob) return null;
    const birth = new Date(dob);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const monthDiff = now.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age -= 1;
    return age;
}

function toExcerpt(text: string | null, max = 160) {
    if (!text) return "";
    const cleaned = text
        .replace(/https?:\/\/\S+|www\.\S+/gi, "")
        .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "")
        .replace(/(?:\+?\d[\s-]?){7,}/g, "")
        .replace(/\s+/g, " ")
        .trim();
    return cleaned.length > max ? `${cleaned.slice(0, max).trimEnd()}…` : cleaned;
}

const lowerText = (column: AnyColumn) => sql`lower(${column}::text)`;

function communityCondition(community: CommunityConfig): SQL {
    return inArray(
        lowerText(profiles.religion),
        community.religions.map((religion) => religion.toLowerCase()),
    );
}

function buildConditions(params: DirectoryParams): SQL[] {
    const community = COMMUNITIES[params.community];
    const conditions: SQL[] = [eq(profiles.status, "approved"), communityCondition(community)];

    if (params.gender) conditions.push(eq(lowerText(profiles.gender), params.gender));
    if (params.education) conditions.push(eq(lowerText(profiles.educationLevel), params.education.toLowerCase()));
    if (params.marital) conditions.push(eq(lowerText(profiles.maritalStatus), params.marital.toLowerCase()));

    const range = AGE_RANGES.find((item) => item.value === params.age);
    if (range) {
        const today = new Date();
        const atLeast = new Date(today.getFullYear() - range.min, today.getMonth(), today.getDate());
        conditions.push(lte(profiles.dob, atLeast));

        if (range.max !== null) {
            const atMostExclusive = new Date(today.getFullYear() - range.max - 1, today.getMonth(), today.getDate());
            conditions.push(gt(profiles.dob, atMostExclusive));
        }
    }

    return conditions;
}

function toNumber(value: string | number | null) {
    if (value === null || value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
}

export async function getPublicProfiles(params: DirectoryParams) {
    const where = and(...buildConditions(params));

    const [rows, [totalRow]] = await Promise.all([
        db
            .select({
                reference: profiles.profileID,
                fullName: profiles.fullName,
                gender: profiles.gender,
                dob: profiles.dob,
                heightCm: profiles.height,
                maritalStatus: profiles.maritalStatus,
                caste: profiles.caste,
                educationLevel: profiles.educationLevel,
                educationDetail: profiles.educationDescription,
                profession: profiles.profession,
                province: profiles.state,
                narrative: profiles.narrative,
                nicVerified: sql<boolean>`coalesce(${verifications.status} = 'verified', false)`,
                phoneVerified: users.phoneVerified,
            })
            .from(profiles)
            .leftJoin(users, eq(users.id, profiles.userId))
            .leftJoin(verifications, eq(verifications.profileId, profiles.id))
            .where(where)
            .orderBy(desc(profiles.updatedAt))
            .limit(PAGE_SIZE)
            .offset((params.page - 1) * PAGE_SIZE),
        db.select({value: count()}).from(profiles).where(where),
    ]);

    const profilesList: PublicProfile[] = rows.map((row) => ({
        reference: row.reference ?? "",
        initials: toInitials(row.fullName),
        gender: row.gender,
        age: toAge(row.dob),
        heightCm: toNumber(row.heightCm),
        maritalStatus: row.maritalStatus,
        caste: row.caste,
        educationLevel: row.educationLevel,
        educationDetail: row.educationDetail,
        profession: row.profession,
        province: row.province,
        excerpt: toExcerpt(row.narrative),
        nicVerified: Boolean(row.nicVerified),
        phoneVerified: Boolean(row.phoneVerified),
    }));

    const total = totalRow?.value ?? 0;

    return {
        profiles: profilesList,
        total,
        pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    };
}

export async function getCommunityCounts(): Promise<Record<CommunityId, number>> {
    const religionKey = sql<string>`lower(${profiles.religion}::text)`;

    const rows = await db
        .select({religion: religionKey, total: count()})
        .from(profiles)
        .where(eq(profiles.status, "approved"))
        .groupBy(religionKey);

    const counts = {} as Record<CommunityId, number>;
    for (const id of COMMUNITY_ORDER) {
        const religions = COMMUNITIES[id].religions.map((religion: string) => religion.toLowerCase());
        counts[id] = rows
            .filter((row) => religions.includes(row.religion))
            .reduce((sum, row) => sum + row.total, 0);
    }
    return counts;
}
