import {
    getReceivedInvitations,
    getSentInvitations,
} from "@/app/actions/invitation-actions";
import { Lock } from "lucide-react";
import TitleHeader from "@/components/dashboard/title-header";
import { Separator } from "@/components/ui/separator";
import {
    InvitationsTabs,
    type InvitationItem,
} from "@/components/dashboard/invitations-tabs";

export const dynamic = "force-dynamic";

export default async function InvitationsPage() {
    const [receivedResult, sentResult] = await Promise.all([
        getReceivedInvitations(),
        getSentInvitations(),
    ]);

    const receivedItems: InvitationItem[] =
        receivedResult.success && receivedResult.data
            ? receivedResult.data.map((inv) => ({
                ...inv,
                direction: "received" as const,
            }))
            : [];

    const sentItems: InvitationItem[] =
        sentResult.success && sentResult.data
            ? sentResult.data.map((inv) => ({
                ...inv,
                direction: "sent" as const,
            }))
            : [];

    const invitations: InvitationItem[] = [...receivedItems, ...sentItems];
    // console.log("Invitations:", invitations)
    return (
        <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 md:gap-6">
                    <div className="flex items-end justify-between w-full">
                        <TitleHeader
                            title="Partner Invitations & Connections"
                            description="Manage incoming interest from verified candidates and track your outgoing introductions."
                        />
                    </div>

                    <Separator />

                    {/* Strict Privacy Callout */}
                    <div className="p-3.5 bg-[#FAF8F5] border border-[#E8E2D7] rounded-lg text-xs text-[#554D45] flex items-start gap-2.5">
                        <Lock className="w-4 h-4 text-[#8E6516] shrink-0 mt-0.5" />
                        <div>
                            <span className="font-semibold text-[#1F1B18]">
                                Confidential Communication:
                            </span>{" "}
                            Telephone numbers and private email addresses are never exposed
                            directly on invitations. Family details are unlocked only upon
                            mutual acceptance.
                        </div>
                    </div>

                    <div className="space-y-4">
                        <InvitationsTabs invitations={invitations} />
                    </div>
                </div>
            </div>
        </div>
    );
}