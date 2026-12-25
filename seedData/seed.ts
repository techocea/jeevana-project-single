import "dotenv/config";
import * as fs from "fs";
import * as path from "path";
import {fileURLToPath} from "url";
import postgres from "postgres";
import {drizzle} from "drizzle-orm/postgres-js";
import {desc, eq, inArray, like, or} from "drizzle-orm";
import * as schema from "@/drizzle/schema";
import {getSupabaseAdmin} from "@/utils/supabase-admin";
import {calculateUserMatchesAction} from "@/app/actions/matchmaking-action";

const {users, profiles, partnerPreferences, profileMatches, verifications} = schema;

const SEED_EMAIL_DOMAIN = "demo.jeevana.lk";
const SEED_PASSWORD = process.env.SEED_PASSWORD ?? "Demo@123456";
const DEMO_EMAIL = `kasun@${SEED_EMAIL_DOMAIN}`;
const CLEAN_ONLY = process.argv.includes("--clean");

type ProfileInsert = typeof profiles.$inferInsert;

interface SeedProfile {
    email: string;
    created_by: string;
    full_name: string;
    contact: string;
    gender: string;
    marital_status: string;
    dob: string;
    religion: string;
    caste: string;
    sub_caste: string | null;
    mother_tongue: string;
    height_cm: string;
    weight_kg: string;
    complexion: string;
    body_type: string;
    blood_group: string;
    smoking_habits: string;
    drinking_habits: string;
    food_preferences: string;
    is_differently_abled: boolean;
    differently_abled_details: string | null;
    education_level: string;
    education_description: string;
    profession: string;
    employed_in: string;
    annual_income_range: string;
    country: string;
    state: string;
    city: string;
    residency_status: string;
    profile_pic: string;
    photo_visible: boolean;
    narrative: string;
    hobbies: string[];
    mail_routing_target: string;
    secondary_email: string | null;
    status: string;
    is_verified: boolean;
}

interface SeedPreference {
    email: string;
    preferred_min_age: number;
    preferred_max_age: number;
    preferred_min_height: string | null;
    preferred_max_height: string | null;
    preferred_religions: string[];
    preferred_castes: string[];
    preferred_marital_statuses: string[];
    preferred_education_levels: string[];
    preferred_professions: string[];
    preferred_annual_income_ranges: string[];
    preferred_residency_statuses: string[];
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set.");

const client = postgres(connectionString, {max: 1, prepare: false});
const db = drizzle(client, {schema});

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readJson<T>(fileName: string): T {
    return JSON.parse(fs.readFileSync(path.join(__dirname, fileName), "utf-8")) as T;
}

async function removeSeededRows() {
    const seededUsers = await db
        .select({id: users.id})
        .from(users)
        .where(like(users.email, `%@${SEED_EMAIL_DOMAIN}`));
    const userIds = seededUsers.map((user) => user.id);
    if (userIds.length === 0) return 0;

    const seededProfiles = await db
        .select({id: profiles.id})
        .from(profiles)
        .where(inArray(profiles.userId, userIds));
    const profileIds = seededProfiles.map((profile) => profile.id);

    await db.delete(profileMatches).where(
        profileIds.length > 0
            ? or(inArray(profileMatches.userId, userIds), inArray(profileMatches.matchedProfileId, profileIds))
            : inArray(profileMatches.userId, userIds),
    );
    if (profileIds.length > 0) {
        await db.delete(verifications).where(inArray(verifications.profileId, profileIds));
    }
    await db.delete(partnerPreferences).where(inArray(partnerPreferences.userId, userIds));
    await db.delete(profiles).where(inArray(profiles.userId, userIds));
    await db.delete(users).where(inArray(users.id, userIds));

    return userIds.length;
}

async function removeSeededAuthUsers() {
    const admin = getSupabaseAdmin();
    const {data, error} = await admin.auth.admin.listUsers({page: 1, perPage: 1000});
    if (error) throw error;

    const seeded = data.users.filter((user) => user.email?.toLowerCase().endsWith(`@${SEED_EMAIL_DOMAIN}`));
    for (const user of seeded) {
        const {error: deleteError} = await admin.auth.admin.deleteUser(user.id);
        if (deleteError) throw deleteError;
    }
    return seeded.length;
}

async function resolveAuthUserId(email: string, fullName: string, existing: Map<string, string>) {
    const admin = getSupabaseAdmin();
    const attributes = {
        password: SEED_PASSWORD,
        email_confirm: true,
        app_metadata: {role: "user"},
        user_metadata: {full_name: fullName, display_name: fullName},
    };

    const existingId = existing.get(email);
    if (existingId) {
        const {error} = await admin.auth.admin.updateUserById(existingId, attributes);
        if (error) throw new Error(`Could not update auth user ${email}: ${error.message}`);
        return existingId;
    }

    const {data, error} = await admin.auth.admin.createUser({email, ...attributes});
    if (error || !data.user) throw new Error(`Could not create auth user ${email}: ${error?.message}`);
    return data.user.id;
}

async function seed() {
    const jsonProfiles = readJson<SeedProfile[]>("profiles.json");
    const jsonPreferences = readJson<SeedPreference[]>("preferences.json");

    for (const profile of jsonProfiles) {
        if (!profile.email.toLowerCase().endsWith(`@${SEED_EMAIL_DOMAIN}`)) {
            throw new Error(`Seed email must end with @${SEED_EMAIL_DOMAIN}: ${profile.email}`);
        }
        if (!jsonPreferences.some((pref) => pref.email.toLowerCase() === profile.email.toLowerCase())) {
            throw new Error(`No preferences entry for ${profile.email}`);
        }
    }

    const admin = getSupabaseAdmin();
    const {data: listed, error: listError} = await admin.auth.admin.listUsers({page: 1, perPage: 1000});
    if (listError) throw listError;

    const existingAuth = new Map<string, string>();
    for (const user of listed.users) {
        if (user.email) existingAuth.set(user.email.toLowerCase(), user.id);
    }

    const seededUserIds: string[] = [];

    for (const p of jsonProfiles) {
        const email = p.email.trim().toLowerCase();
        const pref = jsonPreferences.find((item) => item.email.toLowerCase() === email)!;

        const userId = await resolveAuthUserId(email, p.full_name, existingAuth);

        await db.insert(users).values({
            id: userId,
            fullName: p.full_name,
            email,
            onboardingStatus: "COMPLETED",
            onboardingStep: "COMPLETED",
        });

        await db.insert(profiles).values({
            userId,
            createdBy: p.created_by,
            fullName: p.full_name,
            contact: p.contact,
            gender: p.gender,
            maritalStatus: p.marital_status as ProfileInsert["maritalStatus"],
            dob: new Date(p.dob),
            religion: p.religion,
            caste: p.caste,
            subCaste: p.sub_caste,
            motherTongue: p.mother_tongue,
            height: p.height_cm,
            weight: p.weight_kg,
            complexion: p.complexion,
            bodyType: p.body_type,
            bloodGroup: p.blood_group,
            smoking: p.smoking_habits,
            drinking: p.drinking_habits,
            foodPreferences: p.food_preferences,
            isDifferentlyAbled: p.is_differently_abled,
            differentlyAbledDetails: p.differently_abled_details,
            educationLevel: p.education_level,
            educationDescription: p.education_description,
            profession: p.profession,
            employedIn: p.employed_in,
            annualIncomeRange: p.annual_income_range,
            country: p.country,
            state: p.state,
            city: p.city,
            residencyStatus: p.residency_status as ProfileInsert["residencyStatus"],
            profilePic: p.profile_pic,
            photoVisible: p.photo_visible,
            narrative: p.narrative,
            hobbies: p.hobbies,
            mailRoutingTarget: p.mail_routing_target as ProfileInsert["mailRoutingTarget"],
            secondaryEmail: p.secondary_email,
            status: p.status as ProfileInsert["status"],
            isVerified: p.is_verified,
        });

        await db.insert(partnerPreferences).values({
            userId,
            preferredMinAge: pref.preferred_min_age,
            preferredMaxAge: pref.preferred_max_age,
            preferredMinHeight: pref.preferred_min_height,
            preferredMaxHeight: pref.preferred_max_height,
            preferredReligions: pref.preferred_religions,
            preferredCastes: pref.preferred_castes,
            preferredMaritalStatuses: pref.preferred_marital_statuses,
            preferredEducationLevels: pref.preferred_education_levels,
            preferredProfessions: pref.preferred_professions,
            preferredAnnualIncomeRanges: pref.preferred_annual_income_ranges,
            preferredResidencyStatuses: pref.preferred_residency_statuses,
        });

        seededUserIds.push(userId);
        console.log(`✅ Seeded ${p.full_name}`);
    }

    console.log("🔗 Calculating matches...");
    for (const userId of seededUserIds) {
        const result = await calculateUserMatchesAction(userId);
        if (!result.success) console.warn(`⚠️  Matching skipped for ${userId}: ${result.error}`);
    }

    const [demoUser] = await db.select({id: users.id}).from(users).where(eq(users.email, DEMO_EMAIL));
    if (demoUser) {
        const matches = await db
            .select({name: profiles.fullName, score: profileMatches.score})
            .from(profileMatches)
            .innerJoin(profiles, eq(profiles.id, profileMatches.matchedProfileId))
            .where(eq(profileMatches.userId, demoUser.id))
            .orderBy(desc(profileMatches.score));

        console.log(`\n🎯 Matches for ${DEMO_EMAIL}: ${matches.length}`);
        matches.forEach((match) => console.log(`   ${match.score}  ${match.name}`));
    }
}

async function main() {
    console.log(`🎯 Database host: ${new URL(connectionString!).host}`);

    const removedRows = await removeSeededRows();
    console.log(`🧹 Removed ${removedRows} existing demo accounts from the database.`);

    if (CLEAN_ONLY) {
        const removedAuth = await removeSeededAuthUsers();
        console.log(`🧹 Removed ${removedAuth} demo accounts from Supabase Auth. Demo data is gone.`);
        return;
    }

    await seed();
    console.log(`\n✨ Done. Log in as ${DEMO_EMAIL} with the seed password.`);
}

main()
    .catch((error) => {
        console.error("❌ Seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await client.end();
        process.exit();
    });