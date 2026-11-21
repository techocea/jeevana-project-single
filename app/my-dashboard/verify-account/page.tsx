import VerificationCardsGrid from "@/components/dashboard/verification-grids";
import VerificationProcess from "@/components/dashboard/verification-process";
import TitleHeader from "@/components/dashboard/title-header";
import {Separator} from "@/components/ui/separator";
import {getCurrentUser} from "@/app/actions/profile-actions";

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

    if(!data) return null;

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
                        <VerificationCardsGrid phoneVerified={data.isVerified} nicStatus={"not_submitted"}/>
                    ) : (
                        <VerificationProcess mode={mode}/>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VerifyAccountPage;
