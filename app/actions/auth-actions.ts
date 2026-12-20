"use server";

import {z} from "zod";
import {
    authLoginSchema,
    authRegisterSchema,
    createUserByAdminSchema,
    CreateUserByAdminValues,
    forgotPasswordSchema,
    type AuthLoginValues,
    type AuthRegisterValues,
    type ForgotPasswordValues,
} from "@/lib/validation";
import {db} from "@/lib/db";
import { and, desc, eq, gt} from "drizzle-orm";
import {phoneOtps, users} from "@/drizzle/schema";
import {createClient} from "@/utils/supabase";
import {getSupabaseAdmin} from "@/utils/supabase-admin";
import {redirect} from "next/navigation";
import {AppRole} from "@/types";
import crypto from "crypto";
import {normalizeSlPhone} from "@/helpers/normalize-phone";

function hashOtp(code: string) {
    return crypto.createHash("sha256").update(code).digest("hex");
}

async function sendSmsViaNotifyLk(to: string, message: string) {
    const userId = process.env.NOTIFY_LK_USER_ID;
    const apiKey = process.env.NOTIFY_LK_API_KEY;
    const senderId = process.env.NOTIFY_LK_SENDER_ID || "NotifyDEMO";

    if (!userId || !apiKey) {
        return { error: "SMS gateway is not configured." };
    }

    const params = new URLSearchParams({
        user_id: userId,
        api_key: apiKey,
        sender_id: senderId,
        to,
        message,
    });

    const res = await fetch(`https://app.notify.lk/api/v1/send?${params.toString()}`, {
        method: "GET",
    });

    const json = await res.json();
    if (!res.ok || json.status !== "success") {
        console.error("[NOTIFY_LK_ERROR]:", json);
        return { error: "Failed to send OTP SMS." };
    }

    return { success: true };
}

export async function sendPhoneOtp(userId: string, rawPhone: string) {
    const phone = normalizeSlPhone(rawPhone);
    if (!phone) {
        return { error: "Invalid Sri Lankan phone number." };
    }

    const code = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await db.insert(phoneOtps).values({
        userId,
        phone,
        codeHash: hashOtp(code),
        expiresAt,
    });

    const sms = await sendSmsViaNotifyLk(
        phone,
        `Your Jeevana verification code is ${code}. It expires in 5 minutes.`
    );

    if (sms.error) return sms;
    return { success: true };
}

export async function verifyPhoneOtp(userId: string, code: string) {
    const cleanCode = code.trim();
    if (!/^\d{6}$/.test(cleanCode)) {
        return { error: "Enter the 6-digit OTP code." };
    }

    const [record] = await db
        .select()
        .from(phoneOtps)
        .where(
            and(
                eq(phoneOtps.userId, userId),
                eq(phoneOtps.codeHash, hashOtp(cleanCode)),
                gt(phoneOtps.expiresAt, new Date())
            )
        )
        .orderBy(desc(phoneOtps.createdAt))
        .limit(1);

    if (!record) {
        return { error: "Invalid or expired OTP code." };
    }

    await db
        .update(users)
        .set({ phoneVerified: true })
        .where(eq(users.id, userId));

    await db.delete(phoneOtps).where(eq(phoneOtps.userId, userId));

    return { success: true };
}

export async function loginAdmin(data: AuthLoginValues) {
    const parsed = authLoginSchema.safeParse(data);

    if (!parsed.success) {
        return {
            success: false,
            error: "Validation failed",
            fields: z.treeifyError(parsed.error).errors,
        };
    }

    const email = parsed.data.email.trim().toLowerCase();
    const password = parsed.data.password;

    const supabase = await createClient();

    const {data: authData, error: authError} =
        await supabase.auth.signInWithPassword({email, password});

    if (authError || !authData.user) {
        console.error("loginAdmin failed:", authError?.message);
        return {success: false, error: "Invalid admin email or password."};
    }

    const role = authData.user.app_metadata?.role as AppRole | undefined;
    const allowedRoles: AppRole[] = ["admin", "staff"];

    if (!role || !allowedRoles.includes(role)) {
        await supabase.auth.signOut();
        return {success: false, error: "Access denied. Administrative privileges required."};
    }

    return {success: true};
}

export async function registerUser(data: AuthRegisterValues) {
    const parsed = authRegisterSchema.safeParse(data);

    if (!parsed.success) {
        return {
            error: "Validation failed",
            fields: z.treeifyError(parsed.error).errors,
        };
    }

    const email = parsed.data.email.trim().toLowerCase();
    const fullName = parsed.data.fullName.trim();
    const password = parsed.data.password;
    const phone = normalizeSlPhone(parsed.data.phone);

    if (!phone) {
        return { error: "Invalid Sri Lankan phone number." };
    }

    const supabase = await createClient();

    const {data: authData, error: authError} = await supabase.auth.signUp({
        email,
        password,
    });

    if (authError || !authData.user) {
        return {error: authError?.message || "Registration failed."};
    }

    try {
        await db.insert(users).values({
            id: authData.user.id,
            fullName,
            email,
            phone,
            phoneVerified: false,
            onboardingStatus: "INCOMPLETED",
            onboardingStep: "START",
        });
    } catch (error: any) {
        console.error("[DRIZZLE_REGISTRATION_MIRROR_FAILURE]:", error);
        return {
            error:
                "Account initialization failed. If this persists, your email might already be registered.",
        };
    }

    await sendPhoneOtp(authData.user.id, phone);

    return {
        success: true,
        userId: authData.user.id,
        phone,
        emailVerificationRequired: authData.session === null,
    };
}

export async function loginUser(data: AuthLoginValues) {
    const parsed = authLoginSchema.safeParse(data);

    if (!parsed.success) {
        return {
            error: "Validation failed",
            fields: z.treeifyError(parsed.error).errors,
        };
    }

    const email = parsed.data.email.trim().toLowerCase();
    const password = parsed.data.password;

    const supabase = await createClient();

    const {data: authData, error: authError} =
        await supabase.auth.signInWithPassword({email, password});

    if (authError || !authData.user) {
        console.error("[LOGIN_AUTH_FAILURE]:", authError?.message, authError?.code);
        return {error: "User not registered."};
    }

    await supabase.auth.refreshSession();
    let dbUser;
    try {
        const [fetchedUser] = await db
            .select()
            .from(users)
            .where(eq(users.id, authData.user.id))
            .limit(1);

        dbUser = fetchedUser;
    } catch (error) {
        console.error("[DATABASE_READ_FAILURE]:", error);
        return {error: "A secure connection error occurred. Please try again."};
    }

    let targetRoute = "/my-dashboard";

    if (!dbUser) {
        targetRoute = "/onboarding";
    } else if (dbUser.role === "admin" || dbUser.role === "staff") {
        targetRoute = "/control-panel";
    } else if (dbUser.onboardingStatus === "INCOMPLETED") {
        targetRoute = "/onboarding";
    } else {
        targetRoute = "/my-dashboard";
    }

    return {
        success: true,
        targetRoute,
    };
}

export async function requestPasswordReset(data: ForgotPasswordValues) {
    const parsed = forgotPasswordSchema.safeParse(data);

    if (!parsed.success) {
        const errors = parsed.error.flatten().fieldErrors;
        const error = new Error("Validation failed");
        (error as any).validation = errors;
        throw error;
    }

    const email = parsed.data.email.trim().toLowerCase();

    const found = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

    return {
        success: true,
        emailSent: found.length > 0,
    };
}

export async function createUserByAdmin(data: CreateUserByAdminValues) {
    try {
        const supabase = await createClient();
        const {
            data: {user: currentUser},
        } = await supabase.auth.getUser();

        if (!currentUser) {
            return {error: "Unauthorized access."};
        }

        const metadataRole =
            currentUser.user_metadata?.role;

        let dbRole: string | undefined = undefined;

        if (!metadataRole) {
            const caller = await db.query.users.findFirst({
                where: (u, {eq}) => eq(u.id, currentUser.id),
            });
            dbRole = caller?.role;
        }
        const effectiveRole = (metadataRole || dbRole || "").toLowerCase();

        if (effectiveRole !== "admin") {
            return {error: "Forbidden: Admin privileges required."};
        }

        const parsed = createUserByAdminSchema.safeParse(data);
        if (!parsed.success) {
            return {
                error: "Validation failed",
                fields: z.treeifyError(parsed.error).errors,
            };
        }

        const {email, fullName, password, role, emailConfirm} = parsed.data;
        const cleanEmail = email.trim().toLowerCase();
        const cleanName = fullName.trim();

        const {data: authData, error: authError} =
            await getSupabaseAdmin().auth.admin.createUser({
                email: cleanEmail,
                password,
                email_confirm: emailConfirm, // Marks email as verified immediately
                user_metadata: {
                    full_name: cleanName,
                    role,
                },
            });

        if (authError || !authData.user) {
            return {
                error: authError?.message || "Failed to create user in Auth system.",
            };
        }

        const newUserId = authData.user.id;
        await db.insert(users).values({
            id: newUserId,
            fullName: cleanName,
            email: cleanEmail,
            role,
            onboardingStatus: "COMPLETED",
            onboardingStep: "COMPLETED",
        });

        return {
            success: true,
            message: "User created successfully",
            user: {
                id: newUserId,
                email: cleanEmail,
                fullName: cleanName,
            },
        };
    } catch (error: any) {
        console.error("[ADMIN_WORKFLOW_PROVISION_CRASH]:", error);
        // await supabaseAdmin.auth.admin.deleteUser(newUserId);
        return {
            success: false,
            error: error.message || "Failed to initialize user record.",
        };
    }
}

export async function logout() {
    const supabase = await createClient();
    const {error} = await supabase.auth.signOut();
    if (error) {
        console.error("Logout failed:", error.message);
    }
    redirect("/");
}

