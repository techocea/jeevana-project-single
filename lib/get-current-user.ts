import {cache} from "react";
import {eq} from "drizzle-orm";

import type {AppRole} from "@/types";
import { createClient } from "@/utils/supabase";
import {db} from "@/lib/db";
import {users} from "@/drizzle/schema";

const VALID_ROLES: AppRole[] = ["admin", "staff", "user"];

export const getCurrentUser = cache(async () => {
    const supabase = await createClient();
    const {data, error} = await supabase.auth.getClaims();
    const claims = data?.claims;

    if (error || !claims?.sub) {
        return {success: false, data: null, error: "Unauthorized"};
    }

    const dbUser = await db.query.users.findFirst({
        where: eq(users.id, claims.sub),
    });

    const metaRole = claims.app_metadata?.role as AppRole | undefined;
    const role: AppRole =
        metaRole && VALID_ROLES.includes(metaRole) ? metaRole : "user";

    const userProfile = {
        ...(dbUser ?? {}),
        id: claims.sub,
        email: (claims.email as string | undefined) ?? "",
        fullName:
            dbUser?.fullName ||
            claims.user_metadata?.display_name ||
            "Admin",
        role,
    };

    return {success: true, data: userProfile, error: null};
});