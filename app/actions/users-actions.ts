"use server";

import {eq, or} from "drizzle-orm";
import {db} from "@/lib/db";
import {profiles, users} from "@/drizzle/schema";
import { revalidatePath } from "next/cache";
import {validateAdmin} from "@/app/actions/profile-actions";
import {normalizeSlPhone} from "@/helpers/normalize-phone";
import z from "zod";
import {getSupabaseAdmin} from "@/utils/supabase-admin";

//ADMIN USER ACTIONS
export async function banUser(userId: string) {
  try {
    await db
      .update(users)
      .set({ status: "banned" })
      .where(eq(users.id, userId));

    revalidatePath("/control-panel/user-management");
    return { success: true };
  } catch (error) {
    console.error("[USER_BANNING_ERROR]:", error);
    return { success: false, data: [], error: "Failed to banned user" };
  }
}

export async function reactivateUser(userId: string) {
  try {
    await db
      .update(users)
      .set({ status: "active" })
      .where(eq(users.id, userId));

    revalidatePath("/control-panel/user-management");
  } catch (error) {
    console.error("[USER_REACTIVATING_ERROR]:", error);
    return { success: false, data: [], error: "Failed to reactivate user" };
  }
}

export async function findOrCreateMember(input: {
  email?: string;
  phone?: string;
  fullName?: string;
}) {
  try {
    const {isAuthorized, error} = await validateAdmin();
    if (!isAuthorized) {
      return {success: false as const, error: error ?? "Forbidden"};
    }

    const email = input.email?.trim().toLowerCase() || undefined;
    const rawPhone = input.phone?.trim();
    const phone = rawPhone ? normalizeSlPhone(rawPhone) ?? undefined : undefined;
    const fullName = input.fullName?.trim() || undefined;

    if (!email && !rawPhone) {
      return {success: false as const, error: "Enter an email or a phone number."};
    }
    if (email && !z.string().email().safeParse(email).success) {
      return {success: false as const, error: "Enter a valid email address."};
    }
    if (rawPhone && !phone) {
      return {success: false as const, error: "Enter a valid Sri Lankan mobile number, e.g. 0771234567."};
    }

    const matches = await db
        .select({id: users.id, fullName: users.fullName})
        .from(users)
        .where(or(
            email ? eq(users.email, email) : undefined,
            phone ? eq(users.phone, phone) : undefined,
        ))
        .limit(2);

    if (matches.length > 1) {
      return {success: false as const, error: "This email and phone number belong to two different members."};
    }

    if (matches.length === 1) {
      const existing = matches[0];
      const [profile] = await db
          .select({id: profiles.id})
          .from(profiles)
          .where(eq(profiles.userId, existing.id))
          .limit(1);

      return {
        success: true as const,
        created: false,
        userId: existing.id,
        fullName: existing.fullName,
        existingProfileId: profile?.id ?? null,
      };
    }

    if (!fullName || fullName.length < 2) {
      return {
        success: false as const,
        needsName: true,
        error: "No member found. Enter their full name to create one.",
      };
    }

    const admin = getSupabaseAdmin();
    const {data, error: createError} = await admin.auth.admin.createUser({
      email,
      phone,
      email_confirm: Boolean(email),
      phone_confirm: Boolean(phone),
      app_metadata: {role: "user"},
      user_metadata: {display_name: fullName},
    });

    if (createError || !data.user) {
      console.error("[FIND_OR_CREATE_MEMBER_AUTH_ERROR]:", createError);
      const exists = createError?.code === "email_exists" || createError?.code === "phone_exists";
      return {
        success: false as const,
        error: exists
            ? "An auth account with this email or phone already exists without a member record. Ask the developer to check it."
            : "Could not create the member account.",
      };
    }

    try {
      await db
          .insert(users)
          .values({id: data.user.id, email: email ?? null, phone: phone ?? null, fullName})
          .onConflictDoUpdate({target: users.id, set: {fullName}});
    } catch (dbError) {
      await admin.auth.admin.deleteUser(data.user.id);
      throw dbError;
    }

    return {
      success: true as const,
      created: true,
      userId: data.user.id,
      fullName,
      existingProfileId: null,
    };
  } catch (error) {
    console.error("[FIND_OR_CREATE_MEMBER_ERROR]:", error);
    return {success: false as const, error: "Member lookup failed."};
  }
}