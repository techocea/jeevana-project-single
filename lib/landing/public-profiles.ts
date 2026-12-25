import {and, count, desc, eq, gt, inArray, lte, or, sql, type AnyColumn, type SQL} from "drizzle-orm";
import {db} from "@/lib/db";
import {profiles, users, verifications} from "@/drizzle/schema";
import {AGE_RANGES, PAGE_SIZE, type AgeRangeValue} from "./directory-params";
import type {ProfileFilters} from "@/lib/profiles/profile-filters";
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

interface PublicRow {
    reference: string | null;
    fullName: string | null;
    gender: string | null;
    dob: Date | string | null;
    heightCm: string | null;
    maritalStatus: string | null;
    caste: string | null;
    educationLevel: string | null;
    educationDetail: string | null;
    profession: string | null;
    province: string | null;
    narrative: string | null;
    nicVerified: boolean;
    phoneVerified: boolean | null;
}

const publicSelect = {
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
    nicVerified: sql<boolean>`(coalesce(${profiles.isVerified}, false) or coalesce(${verifications.status} = 'verified', false))`,
    phoneVerified: users.phoneVerified,
};

const basePublicQuery = () =>
    db
        .select(publicSelect)
        .from(profiles)
        .leftJoin(users, eq(users.id, profiles.userId))
        .leftJoin(verifications, eq(verifications.profileId, profiles.id));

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

function toNumber(value: string | number | null) {
    if (value === null || value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
}

function toPublicProfile(row: PublicRow): PublicProfile {
    return {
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
    };
}

const lowerText = (column: AnyColumn) => sql`lower(${column}::text)`;

function communityCondition(community: CommunityConfig): SQL {
    return inArray(
        lowerText(profiles.religion),
        community.religions.map((religion: string) => religion.toLowerCase()),
    );
}

function ageConditions(age?: AgeRangeValue): SQL[] {
    const range = AGE_RANGES.find((item) => item.value === age);
    if (!range) return [];

    const today = new Date();
    const conditions: SQL[] = [
        lte(profiles.dob, new Date(today.getFullYear() - range.min, today.getMonth(), today.getDate())),
    ];

    if (range.max !== null) {
        conditions.push(
            gt(profiles.dob, new Date(today.getFullYear() - range.max - 1, today.getMonth(), today.getDate())),
        );
    }
    return conditions;
}

export async function searchPublicProfiles(filters: ProfileFilters) {
    const conditions: SQL[] = [eq(profiles.status, "approved"), ...ageConditions(filters.age)];

    if (filters.community !== "all") conditions.push(communityCondition(COMMUNITIES[filters.community]));
    if (filters.gender) conditions.push(eq(lowerText(profiles.gender), filters.gender));
    if (filters.marital) conditions.push(eq(lowerText(profiles.maritalStatus), filters.marital));
    if (filters.education) conditions.push(eq(profiles.educationLevel, filters.education));
    if (filters.profession) conditions.push(eq(profiles.profession, filters.profession));
    if (filters.caste) conditions.push(eq(profiles.caste, filters.caste));
    if (filters.motherTongue) conditions.push(eq(profiles.motherTongue, filters.motherTongue));

    const where = and(...conditions);

    const [rows, [totalRow]] = await Promise.all([
        basePublicQuery()
            .where(where)
            .orderBy(desc(profiles.updatedAt))
            .limit(PAGE_SIZE)
            .offset((filters.page - 1) * PAGE_SIZE),
        db.select({value: count()}).from(profiles).where(where),
    ]);

    const total = totalRow?.value ?? 0;

    return {
        profiles: rows.map(toPublicProfile),
        total,
        pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    };
}

export async function getFeaturedProfiles(community: CommunityId, limit = 9) {
    const rows = await basePublicQuery()
        .where(
            and(
                eq(profiles.status, "approved"),
                communityCondition(COMMUNITIES[community]),
                or(eq(profiles.isVerified, true), eq(verifications.status, "verified")),
            ),
        )
        .orderBy(desc(profiles.updatedAt))
        .limit(limit);

    return rows.map(toPublicProfile);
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