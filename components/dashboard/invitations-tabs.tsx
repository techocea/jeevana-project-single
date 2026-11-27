"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import InvitationCard, {
    CounterpartProfile,
} from "@/components/dashboard/invitation-card";

export interface InvitationItem {
    invitationId: string;
    direction: "received" | "sent";
    status: "pending" | "accepted" | "declined";
    message: string | null;
    createdAt: Date | string;
    counterpart: CounterpartProfile;
}

interface InvitationsTabsProps {
    invitations: InvitationItem[];
}

export function InvitationsTabs({ invitations }: InvitationsTabsProps) {
    const receivedInvitations = invitations.filter(
        (inv) => inv.direction === "received",
    );
    const sentInvitations = invitations.filter(
        (inv) => inv.direction === "sent",
    );

    return (
        <Tabs defaultValue="received" className="w-full space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-2 bg-muted border border-[#E0D8CB]">
                <TabsTrigger
                    value="received"
                    className="flex items-center gap-2 text-muted-foreground hover:text-muted-foreground data-[state=active]:bg-white data-[state=active]:text-[#1F1B18]"
                >
                    <span>Received</span>
                    {receivedInvitations.length > 0 && (
                        <span className="rounded-full bg-[#8E6516]/15 px-2 py-0.5 text-xs font-semibold text-[#8E6516]">
                            {receivedInvitations.length}
                        </span>
                    )}
                </TabsTrigger>

                <TabsTrigger
                    value="sent"
                    className="flex items-center gap-2 text-muted-foreground hover:text-muted-foreground data-[state=active]:bg-white data-[state=active]:text-[#1F1B18]"
                >
                    <span>Sent</span>
                    {sentInvitations.length > 0 && (
                        <span className="rounded-full bg-[#E8E2D7] px-2 py-0.5 text-xs font-semibold text-[#554D45]">
                            {sentInvitations.length}
                        </span>
                    )}
                </TabsTrigger>
            </TabsList>

            {/* Received Tab */}
            <TabsContent value="received" className="space-y-4">
                {receivedInvitations.length > 0 ? (
                    receivedInvitations.map((inv) => (
                        <InvitationCard
                            key={inv.invitationId}
                            invitationId={inv.invitationId}
                            status={inv.status}
                            message={inv.message}
                            createdAt={inv.createdAt}
                            counterpart={inv.counterpart}
                            direction="received"
                        />
                    ))
                ) : (
                    <div className="bg-white rounded-lg border border-[#E8E2D7] py-10 text-center text-sm text-[#7A7065]">
                        No received invitations yet.
                    </div>
                )}
            </TabsContent>

            {/* Sent Tab */}
            <TabsContent value="sent" className="space-y-4">
                {sentInvitations.length > 0 ? (
                    sentInvitations.map((inv) => (
                        <InvitationCard
                            key={inv.invitationId}
                            invitationId={inv.invitationId}
                            status={inv.status}
                            message={inv.message}
                            createdAt={inv.createdAt}
                            counterpart={inv.counterpart}
                            direction="sent"
                        />
                    ))
                ) : (
                    <div className="bg-white rounded-lg border border-[#E8E2D7] py-10 text-center text-sm text-[#7A7065]">
                        No sent invitations yet.
                    </div>
                )}
            </TabsContent>
        </Tabs>
    );
}