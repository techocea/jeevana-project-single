import VerificationCardsGrid from "@/components/dashboard/verification-grids";
import VerificationProcess from "@/components/dashboard/verification-process";
import TitleHeader from "@/components/dashboard/title-header";
import {Separator} from "@/components/ui/separator";
import {getCurrentUser, getUserProfile} from "@/app/actions/profile-actions";
import {db} from "@/lib/db";
import {redirect} from "next/navigation";
import {desc, eq} from "drizzle-orm";
import {verifications} from "@/drizzle/schema";

interface PageProps {
    searchParams: Promise<{ mode?: string }>;
}

const VerifyAccountPage = async ({searchParams}: PageProps) => {
    const params = await searchParams;
    const mode: "phone" | "nic" | undefined =
        params.mode === "phone"
            ? "phone"
            : params.mode === "nic"
                ? "nic" : undefined;
    const {data} = await getCurrentUser();
    if (!data) return null;

    const {data: profile} = await getUserProfile(data.id);
    console.log("profile",profile);

    const [latest] = profile
        ? await db
            .select({
                status: verifications.status,
                rejectionReason: verifications.rejectionReason,
            })
            .from(verifications)
            .where(eq(verifications.profileId, profile.id))
            .orderBy(desc(verifications.createdAt))
            .limit(1)
        : [];

    const nicStatus = profile?.isVerified ? "verified" : (latest?.status ?? "not_submitted");

    // Block opening the NIC form directly by URL when a resubmission isn't allowed
    if (mode === "nic" && (nicStatus === "pending" || nicStatus === "verified")) {
        redirect("/my-dashboard/verify-account");
    }
    return (
        <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 md:gap-6">
                    <div className="flex items-end justify-between w-full">
                        <TitleHeader
                            isGreeting={false}
                            title="Account Verification & Trust Credentials"
                            description="Verify your phone and National Identity Card to receive the prestigious 'Verified Member' seal on your advertisement."
                        />
                    </div>

                    <Separator/>

                    {!mode ? (
                        <VerificationCardsGrid phoneVerified={profile?.isVerified} nicStatus={nicStatus}/>
                    ) : (
                        <VerificationProcess mode={mode}/>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VerifyAccountPage;
