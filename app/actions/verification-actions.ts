"use server";

import {revalidatePath} from "next/cache";
import {z} from "zod";
import {getCurrentUser, validateAdmin} from "@/app/actions/profile-actions";
import {db} from "@/lib/db";
import {profiles, users, verifications} from "@/drizzle/schema";
import {eq,desc,and} from "drizzle-orm";
import {getSupabaseAdmin} from "@/utils/supabase-admin";

const SubmitVerificationSchema = z.object({
    documentFrontUrl: z.string().min(1, "Front NIC image is required"),
    documentBackUrl: z.string().min(1, "Back NIC image is required"),
    idNumber: z
        .string()
        .trim()
        .regex(/^(\d{9}[vVxX]|\d{12})$/, "Enter a valid NIC number")
        .transform((v) => v.toUpperCase()),
});

export type SubmitVerificationInput = z.infer<typeof SubmitVerificationSchema>;

export async function submitVerificationAction(input: SubmitVerificationInput) {
    try {
        const validatedData = SubmitVerificationSchema.parse(input);

        const {data: currentUser} = await getCurrentUser();

        if (!currentUser) {
            return {
                success: false,
                message: "Session expired. Please log in again to complete verification.",
            };
        }

        const ownsPath = (path: string) =>
            path.startsWith(`${currentUser.id}/`) && !path.includes("..");

        if (!ownsPath(validatedData.documentFrontUrl) || !ownsPath(validatedData.documentBackUrl)) {
            return {success: false, message: "Invalid document upload. Please try again."};
        }

        const profile = await db.query.profiles.findFirst({
            where: eq(profiles.userId, currentUser.id),
            columns: { id: true },
        });

        if (!profile) {
            return {
                success: false,
                message: "Profile record not found. Please complete basic onboarding first.",
            };
        }

        const existing = await db.query.verifications.findFirst({
            where: eq(verifications.profileId, profile.id),
            columns: {status: true},
        });

        if (existing?.status === "verified") {
            return {success: false, message: "Your NIC is already verified."};
        }

        await db
            .insert(verifications)
            .values({
                profileId: profile.id,
                idNumber: validatedData.idNumber,
                documentFrontUrl: validatedData.documentFrontUrl,
                documentBackUrl: validatedData.documentBackUrl,
                status: "pending",
                updatedAt: new Date(),
            })
            .onConflictDoUpdate({
                target: verifications.profileId, // Unique constraint on profile_id
                set: {
                    idNumber: validatedData.idNumber,
                    documentFrontUrl: validatedData.documentFrontUrl,
                    documentBackUrl: validatedData.documentBackUrl,
                    status: "pending",
                    rejectionReason: null, // Clear any previous rejection notes
                    updatedAt: new Date(),
                },
            });

        revalidatePath("/my-dashboard/verify-account");

        return {
            success: true,
            message: "NIC verification documents submitted successfully.",
        };
    } catch (err) {
        console.error("[SUBMIT_VERIFICATION_ACTION_ERROR]", err);
        return {
            success: false,
            message: "An unexpected error occurred while processing your request.",
        };
    }
}

const BUCKET = "nic_documents";
const SIGNED_URL_TTL_SECONDS = 300;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Accepts either a stored file path or a full public URL
function toStoragePath(value: string) {
    const marker = `/${BUCKET}/`;
    const index = value.indexOf(marker);
    if (index === -1) return value;
    return decodeURIComponent(value.slice(index + marker.length).split("?")[0]);
}

async function signDocument(value: string | null) {
    if (!value) return null;
    const {data, error} = await getSupabaseAdmin()
        .storage.from(BUCKET)
        .createSignedUrl(toStoragePath(value), SIGNED_URL_TTL_SECONDS);
    if (error) {
        console.error("[ADMIN:SIGN_DOCUMENT_ERROR]:", error);
        return null;
    }
    return data.signedUrl;
}

export async function getVerificationForReview(verificationId: string) {
    if (!UUID_RE.test(verificationId)) {
        return {success: false as const, data: null, error: "Not found"};
    }

    try {
        const {isAuthorized} = await validateAdmin();

        if (!isAuthorized) return {success: false, error: "Forbidden"};

        const [row] = await db
            .select({
                profile: profiles,
                verification: verifications,
                email: users.email,
            })
            .from(verifications)
            .innerJoin(profiles, eq(verifications.profileId, profiles.id))
            .leftJoin(users, eq(profiles.userId, users.id))
            .where(eq(verifications.id, verificationId))
            .orderBy(desc(verifications.createdAt))
            .limit(1);

        if (!row) return {success: false as const, data: null, error: "Not found"};


        const [frontUrl, backUrl] = await Promise.all([
            signDocument(row.verification.documentFrontUrl),
            signDocument(row.verification.documentBackUrl),
        ]);

        return {
            success: true as const,
            error: null,
            data: {
                profile: {...row.profile, email: row.email},
                verification: {
                    id: row.verification.id,
                    idNumber: row.verification.idNumber,
                    status: row.verification.status,
                    rejectionReason: row.verification.rejectionReason,
                    submittedAt: row.verification.createdAt,
                    frontUrl,
                    backUrl,
                },
            },
        };
    } catch (error) {
        console.error("[ADMIN:VERIFICATION_REVIEW_ERROR]:", error);
        return {success: false as const, data: null, error: "Failed to load verification."};
    }
}

export async function approveVerification(verificationId: string) {
    try {
        if (!(await validateAdmin())) return {success: false, error: "Forbidden"};

        await db.transaction(async (tx) => {
            const [updated] = await tx
                .update(verifications)
                .set({status: "verified", rejectionReason: null, updatedAt: new Date()})
                .where(and(eq(verifications.id, verificationId), eq(verifications.status, "pending")))
                .returning({profileId: verifications.profileId});

            if (!updated) throw new Error("NOT_PENDING");

            await tx
                .update(profiles)
                .set({isVerified: true, status: "approved", updatedAt: new Date()})
                .where(eq(profiles.id, updated.profileId));
        });

        revalidatePath("/control-panel/verification");
        return {success: true};
    } catch (error: any) {
        if (error?.message === "NOT_PENDING") {
            return {success: false, error: "This submission is no longer pending."};
        }
        console.error("[APPROVE_VERIFICATION_ERROR]:", error);
        return {success: false, error: "Failed to approve verification."};
    }
}

export async function rejectVerification(verificationId: string, reason: string) {
    try {
        if (!(await validateAdmin())) return {success: false, error: "Forbidden"};

        const trimmed = reason.trim();
        if (trimmed.length < 5) {
            return {success: false, error: "Please give a rejection reason (at least 5 characters)."};
        }

        const [updated] = await db
            .update(verifications)
            .set({status: "rejected", rejectionReason: trimmed, updatedAt: new Date()})
            .where(and(eq(verifications.id, verificationId), eq(verifications.status, "pending")))
            .returning({id: verifications.id});

        if (!updated) return {success: false, error: "This submission is no longer pending."};

        revalidatePath("/control-panel/verification");
        return {success: true};
    } catch (error) {
        console.error("[REJECT_VERIFICATION_ERROR]:", error);
        return {success: false, error: "Failed to reject verification."};
    }
}