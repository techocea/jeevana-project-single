"use client";

import type {ReactNode} from "react";
import Link from "next/link";
import {CheckCircle2, Lock, MapPin} from "lucide-react";
import {Button} from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import type {PublicProfile} from "@/lib/landing/public-profiles";
import {getGenderLabel, getHeightLabel, toTitleCase} from "@/lib/landing/format";

const Stat = ({label, children}: {label: string; children: ReactNode}) => (
    <div>
        <span className="text-[11px] text-[#635A50] block">{label}</span>
        <span className="font-semibold text-[#1E1B18]">{children}</span>
    </div>
);

const Section = ({label, children}: {label: string; children: ReactNode}) => (
    <div>
        <span className="text-[11px] font-semibold text-[#635A50] block">{label}</span>
        <p className="text-[#1E1B18] mt-0.5">{children}</p>
    </div>
);

interface ProfileSummaryDialogProps {
    profile: PublicProfile;
    children: ReactNode;
}

export const ProfileSummaryDialog = ({profile, children}: ProfileSummaryDialogProps) => {
    const education = [profile.educationDetail, profile.educationLevel].filter(Boolean).join(" · ");

    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-xl p-0 gap-0 overflow-hidden">
                <DialogHeader className="px-6 py-4 bg-[#FAF8F5] border-b border-[#E8E2D7] text-left">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-md bg-[#F3ECE1] border border-[#E2D8C8] text-primary font-editorial font-semibold flex items-center justify-center shrink-0">
                            {profile.initials}
                        </div>
                        <div>
                            <DialogTitle className="font-editorial text-xl">
                                Proposal {profile.initials} ·{" "}
                                <span className="font-mono text-base text-primary">{profile.reference}</span>
                            </DialogTitle>
                            <DialogDescription className="text-xs mt-0.5">
                                {[getGenderLabel(profile.gender), profile.caste].filter(Boolean).join(" · ")}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="p-6 space-y-5 text-xs max-h-[65vh] overflow-y-auto">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-4 border-b border-[#F2ECE3] tabular-nums">
                        <Stat label="Age & height">
                            {[profile.age ? `${profile.age} yrs` : null, getHeightLabel(profile.heightCm) || null]
                                .filter(Boolean)
                                .join(" · ") || "—"}
                        </Stat>
                        <Stat label="Province">
                            <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-primary"/>
                                {profile.province ?? "—"}
                            </span>
                        </Stat>
                        <Stat label="Marital status">{toTitleCase(profile.maritalStatus) || "—"}</Stat>
                        <Stat label="Community">{profile.caste ?? "—"}</Stat>
                    </div>

                    <div className="space-y-2.5">
                        {education && <Section label="Education">{education}</Section>}
                        {profile.profession && <Section label="Profession">{profile.profession}</Section>}
                        {profile.excerpt && <Section label="About">{profile.excerpt}</Section>}
                    </div>

                    {(profile.nicVerified || profile.phoneVerified) && (
                        <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#15803D] font-medium">
                            {profile.nicVerified && (
                                <span className="inline-flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5"/>
                                    NIC identity verified
                                </span>
                            )}
                            {profile.phoneVerified && (
                                <span className="inline-flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5"/>
                                    Phone verified
                                </span>
                            )}
                        </div>
                    )}

                    <div className="p-4 rounded-md bg-[#FAF8F5] border border-[#E8E2D7] space-y-2">
                        <div className="flex items-center gap-2 font-semibold text-[#1E1B18]">
                            <Lock className="w-4 h-4 text-primary"/>
                            Portrait and contact details are protected
                        </div>
                        <p className="text-[#635A50] leading-relaxed">
                            For family privacy, member photographs, full names and contact details are never shown to
                            guests. Sign in or register to view permitted photos and send an introduction.
                        </p>
                    </div>
                </div>

                <DialogFooter className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E8E2D7] gap-2 sm:gap-2">
                    <Button asChild variant="outline">
                        <Link href="/auth?mode=login">Sign in to unlock</Link>
                    </Button>
                    <Button asChild>
                        <Link href="/auth?mode=register">Register proposal</Link>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};