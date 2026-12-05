"use client";

import {useState, useTransition} from "react";
import {useRouter} from "next/navigation";
import {Check, Loader2, X} from "lucide-react";
import toast from "react-hot-toast";
import {Button} from "@/components/ui/button";
import {Textarea} from "@/components/ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {approveVerification, rejectVerification} from "@/app/actions/verification-actions";

export default function ReviewActions({verificationId}: { verificationId: string }) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [rejectOpen, setRejectOpen] = useState(false);
    const [reason, setReason] = useState("");

    const handleApprove = () =>
        startTransition(async () => {
            const result = await approveVerification(verificationId);
            if (!result.success) {
                toast.error(result.error ?? "Failed to approve verification.");
                return;
            }
            toast.success("Profile verified.");
            router.refresh();
        });

    const handleReject = () =>
        startTransition(async () => {
            const result = await rejectVerification(verificationId, reason);
            if (!result.success) {
                toast.error(result.error ?? "Failed to reject verification.");
                return;
            }
            toast.success("Verification rejected.");
            setRejectOpen(false);
            setReason("");
            router.refresh();
        });

    return (
        <>
            <div className="flex items-center gap-3">
                <Button type="button" disabled={isPending} onClick={handleApprove} variant="approved">
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin"/> : <Check className="h-4 w-4"/>}
                    Approve &amp; verify
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => setRejectOpen(true)}
                    className="text-red-700 hover:bg-red-50"
                >
                    <X className="h-4 w-4"/>
                    Reject
                </Button>
            </div>

            <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject verification</DialogTitle>
                        <DialogDescription>
                            The member will see this reason and can resubmit their documents.
                        </DialogDescription>
                    </DialogHeader>

                    <Textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="e.g. The back of the card is blurry. Please upload a clearer photo."
                        rows={4}
                        maxLength={500}
                    />

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setRejectOpen(false)} disabled={isPending}>
                            Cancel
                        </Button>
                        <Button type="button" onClick={handleReject} disabled={isPending || reason.trim().length < 5}>
                            {isPending && <Loader2 className="h-4 w-4 animate-spin"/>}
                            Confirm rejection
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}