"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Check,
    X,
    CheckCircle2,
    MessageSquare,
    Phone,
    User,
} from "lucide-react";
import {respondToInvitation, withdrawInvitation} from "@/app/actions/invitation-actions";
import toast from "react-hot-toast";
import {Button} from "@/components/ui/button";
import {getAccurateAge} from "@/helpers/format-date";

export interface CounterpartProfile {
    id: string;
    profileID: string;
    fullName: string | null;
    profilePic: string | null;
    photoVisible?: boolean | null;
    dob: Date | null;
    profession: string | null;
    city: string | null;
    country: string | null;
    contact: string | null;
}

interface InvitationCardProps {
    invitationId: string;
    status: "pending" | "accepted" | "declined";
    message: string | null;
    createdAt: string | Date;
    counterpart: CounterpartProfile;
    direction: "sent" | "received";
}

function getStatusBadgeClass(status: "pending" | "accepted" | "declined") {
    switch (status) {
        case "accepted":
            return "bg-[#DCFCE7] text-[#15803D]";
        case "pending":
            return "bg-[#FEF3C7] text-[#B45309]";
        case "declined":
            return "bg-[#FEE2E2] text-[#B91C1C]";
        default:
            return "bg-[#F2ECE3] text-[#7A7065]";
    }
}

export default function InvitationCard({
                                           invitationId,
                                           status: initialStatus,
                                           message,
                                           createdAt,
                                           counterpart,
                                           direction,
                                       }: InvitationCardProps) {
    const router = useRouter();
    const [status, setStatus] = useState<"pending" | "accepted" | "declined">(
        initialStatus,
    );
    const [contact, setContact] = useState<string | null>(counterpart.contact);
    const [loadingAction, setLoadingAction] = useState<"accept" | "decline" | "withdraw" | null>(
        null,
    );
    const [isRemoved, setIsRemoved] = useState(false);

    const handleAccept = async () => {
        setLoadingAction("accept");
        try {
            const result = await respondToInvitation(invitationId, "accept");
            if (!result.success) {
                toast.error(result.error || "Failed to accept invitation.");
                return;
            }
            setStatus("accepted");
            setContact(result.data?.revealedContact ?? counterpart.contact ?? null);
            toast.success(
                `Connection established with ${counterpart.fullName || counterpart.profileID}!`,
            );
            router.refresh();
        } catch (error) {
            console.error("[INVITATION_ACCEPT_ERROR]:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoadingAction(null);
        }
    };

    const handleDecline = async () => {
        setLoadingAction("decline");
        try {
            const result = await respondToInvitation(invitationId, "decline");
            if (!result.success) {
                toast.error(result.error || "Failed to decline invitation.");
                return;
            }
            setStatus("declined");
            toast.success(
                `Invitation from ${counterpart.fullName || counterpart.profileID} declined.`,
            );
            router.refresh();
        } catch (error) {
            console.error("[INVITATION_DECLINE_ERROR]:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoadingAction(null);
        }
    };

    const handleWithdraw = async () => {
        setLoadingAction("withdraw");
        try {
            const result = await withdrawInvitation(invitationId);
            if (!result.success) {
                toast.error(result.error || "Failed to withdraw invitation.");
                return;
            }
            setIsRemoved(true);
            toast.success(
                `Invitation to ${counterpart.fullName || counterpart.profileID} withdrawn.`,
            );
            router.refresh();
        } catch (error) {
            console.error("[INVITATION_WITHDRAW_ERROR]:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoadingAction(null);
        }
    };

    const displayName = counterpart.fullName || counterpart.profileID;
    const showPhoto =
        (counterpart.photoVisible ?? true) && Boolean(counterpart.profilePic);
    const locationText = [counterpart.city, counterpart.country]
        .filter(Boolean)
        .join(", ");
    const parsedDOB = counterpart.dob ? counterpart.dob.toISOString().split("T")[0] : null;
    const age = parsedDOB
        ? getAccurateAge(parsedDOB)
        : null;
    const metaSegments = [
        age ? `${age} yrs` : null,
        counterpart.profession,
        locationText || null,
    ].filter(Boolean);
    const formattedDate = new Date(createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

    if (isRemoved) return null;

    return (
        <div className="bg-white rounded-lg border border-[#E8E2D7] p-5 shadow-2xs hover:border-[#D6CDBC] transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            {/* Left Profile Info & Message */}
            <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="w-14 h-14 rounded-lg bg-[#FAF8F5] border border-[#D6CDBC] overflow-hidden shrink-0 flex items-center justify-center">
                    {showPhoto && counterpart.profilePic ? (
                        <img
                            src={counterpart.profilePic}
                            alt={displayName}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                        />
                    ) : (
                        <User className="w-6 h-6 text-[#8E6516]" />
                    )}
                </div>

                <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-editorial text-lg font-semibold text-[#1F1B18]">
                            {displayName}
                        </span>
                        <span className="font-mono text-[11px] text-[#665D52] bg-[#FAF8F5] px-1.5 py-0.5 rounded border border-[#E8E2D7]">
                            {counterpart.profileID}
                        </span>
                        <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded capitalize ${getStatusBadgeClass(status)}`}
                        >
                            {status}
                        </span>
                    </div>

                    {metaSegments.length > 0 && (
                        <div className="text-xs text-[#554D45]">
                            {metaSegments.join(" · ")}
                        </div>
                    )}

                    {message && (
                        <div className="text-xs text-[#4A423A] bg-[#FAF8F5] p-2.5 rounded border border-[#F2ECE3] mt-2 italic flex items-start gap-2">
                            <MessageSquare className="w-3.5 h-3.5 text-[#8E6516] shrink-0 mt-0.5" />
                            <span>&ldquo;{message}&rdquo;</span>
                        </div>
                    )}

                    {status === "accepted" && contact && (
                        <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] rounded px-2.5 py-1">
                            <Phone className="w-3.5 h-3.5 shrink-0" />
                            <span>{contact}</span>
                        </div>
                    )}

                    <div className="text-[11px] text-[#8C8375] pt-1">
                        {direction === "sent" ? "Dispatched on" : "Received on"} {formattedDate}
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                {direction === "received" && status === "pending" && (
                    <>
                        <Button
                            type="button"
                            disabled={loadingAction !== null}
                            onClick={handleAccept}
                            variant={"approved"}
                        >
                            <Check className="w-3.5 h-3.5" />
                            <span>{loadingAction === "accept" ? "Accepting..." : "Accept"}</span>
                        </Button>
                        <Button
                            type="button"
                            disabled={loadingAction !== null}
                            onClick={handleDecline}
                            className="px-3.5 py-1.5 bg-white border border-[#D6CDBC] hover:bg-[#FEF2F2] disabled:opacity-60 text-[#B91C1C] text-xs font-medium rounded-md transition-colors flex items-center gap-1"
                        >
                            <X className="w-3.5 h-3.5" />
                            <span>{loadingAction === "decline" ? "Declining..." : "Decline"}</span>
                        </Button>
                    </>
                )}

                {direction === "sent" && status === "pending" && (
                    <Button
                        type="button"
                        disabled={loadingAction !== null}
                        onClick={handleWithdraw}
                        className="px-3.5 py-1.5 bg-white border border-[#D6CDBC] hover:bg-[#FEF2F2] disabled:opacity-60 text-[#B91C1C] text-xs font-medium rounded-md transition-colors flex items-center gap-1"
                    >
                        <X className="w-3.5 h-3.5" />
                        <span>{loadingAction === "withdraw" ? "Withdrawing..." : "Withdraw Invitation"}</span>
                    </Button>
                )}

                {status === "accepted" && (
                    <span className="text-xs text-[#15803D] font-medium flex items-center gap-1 bg-[#F0FDF4] px-2.5 py-1 rounded border border-[#BBF7D0]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Connection Established</span>
                    </span>
                )}
            </div>
        </div>
    );
}