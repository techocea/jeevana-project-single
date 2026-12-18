import Link from "next/link";
import {Card, CardContent} from "@/components/ui/card";
import {Phone, CreditCard, CheckCircle2, AlertCircle} from "lucide-react";
import {getNicStatusBadge} from "@/helpers/get-status-badge";

interface VerificationCardsGridProps {
    phoneVerified?: boolean | null;
    nicStatus: "not_submitted" | "pending" | "verified" | "rejected";
}

export default function VerificationCardsGrid({phoneVerified, nicStatus}: VerificationCardsGridProps) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
            <Card className="group relative overflow-hidden rounded-lg border border-slate-200/80 bg-white p-2 shadow-2xs transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900">
                <Link href="/my-dashboard/verify-account?mode=phone" className="block">
                    <CardContent className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                                <Phone className="h-5 w-5" />
                            </div>
                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Phone Number Verification
                                </h4>
                               <span className="text-xs text-muted-foreground">Registered Contact:</span>
                            </div>
                        </div>
                        {phoneVerified ? (
                            <span
                                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#DCFCE7] text-[#15803D] rounded-full text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4"/>
                <span>Phone Verified</span>
              </span>
                        ) : (
                            <span
                                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FEE2E2] text-[#B91C1C] rounded-full text-xs font-semibold">
                <AlertCircle className="w-4 h-4"/> Not Verified
                  </span>
                        )}
                    </CardContent>
                </Link>
            </Card>

            <Card
                className="group relative overflow-hidden rounded-lg border border-slate-200/80 bg-white p-2 shadow-2xs transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900">
                <Link href="/my-dashboard/verify-account?mode=nic" className="block">
                    <CardContent className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                                <CreditCard className="h-5 w-5" />
                            </div>
                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                    National Identity Card (NIC) Identity Verification
                                </h4>
                            </div>
                        </div>
                        {getNicStatusBadge(nicStatus)}
                    </CardContent>
                </Link>
            </Card>
        </div>
    )
}

