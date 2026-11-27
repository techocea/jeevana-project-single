"use server"

import {db} from "@/lib/db";
import {profiles, partnerPreferences, profileMatches} from "@/drizzle/schema";
import {and, eq, ne, notInArray, sql} from "drizzle-orm";
import {MIN_MATCH_SCORE, scoreCandidate} from "@/lib/match-scoring";


export async function calculateUserMatchesAction(userId: string) {
    const [userProfile, prefs] = await Promise.all([
        db.query.profiles.findFirst({where: eq(profiles.userId, userId)}),
        db.query.partnerPreferences.findFirst({
            where: eq(partnerPreferences.userId, userId),
        }),
    ]);

    if (!userProfile || !prefs) {
        return {success: false as const, error: "Profile or preferences missing"};
    }

    const candidates = await db.query.profiles.findMany({
        where: and(
            ne(profiles.userId, userId),
            eq(profiles.gender, userProfile.gender === "male" ? "female" : "male"),
            eq(profiles.status, "approved"),
        ),
    });

    const now = new Date();
    const rows = candidates
        .map((candidate) => ({candidate, ...scoreCandidate(candidate, prefs)}))
        .filter((m) => m.score >= MIN_MATCH_SCORE)
        .map((m) => ({
            userId,
            matchedProfileId: m.candidate.id,
            score: m.score,
            matchReasons: m.reasons,
            updatedAt: now,
        }));

    await db.transaction(async (tx) => {
        if (rows.length > 0) {
            await tx
                .insert(profileMatches)
                .values(rows)
                .onConflictDoUpdate({
                    target: [profileMatches.userId, profileMatches.matchedProfileId],
                    set: {
                        score: sql.raw(`excluded."${profileMatches.score.name}"`),
                        matchReasons: sql.raw(`excluded."${profileMatches.matchReasons.name}"`),
                        updatedAt: now,
                    },
                });
        }

        await tx.delete(profileMatches).where(
            rows.length > 0
                ? and(
                    eq(profileMatches.userId, userId),
                    notInArray(profileMatches.matchedProfileId, rows.map((r) => r.matchedProfileId)),
                )
                : eq(profileMatches.userId, userId),
        );
    });

    return {success: true as const, count: rows.length};
}