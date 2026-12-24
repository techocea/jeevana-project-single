import VerificationCardsGrid from "@/components/dashboard/verification-grids";
import VerificationProcess from "@/components/dashboard/verification-process";
import TitleHeader from "@/components/dashboard/title-header";
import {Separator} from "@/components/ui/separator";
import {getCurrentUser} from "@/lib/get-current-user";
import {redirect} from "next/navigation";
import {getMyNicVerification} from "@/helpers/get-nic-verification";
import {VerificationNotice} from "@/components/dashboard/verification-notice";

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

    if (!data) redirect("/auth");

    const nic = await getMyNicVerification(data.id);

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

                    {!mode && nic.status === "pending" && (
                        <VerificationNotice title="Your NIC documents have been received">
                            Document verification will take up to 24 hours. You will see the result here once our team has reviewed it.
                        </VerificationNotice>
                    )}

                    {mode && !(mode === "nic" && nic.status === "verified") ? (
                        <VerificationProcess mode={mode}/>
                    ) : (
                        <VerificationCardsGrid phoneVerified={data.phoneVerified} nicStatus={nic.status}/>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VerifyAccountPage;
