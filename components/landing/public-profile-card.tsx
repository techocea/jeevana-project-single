import {Fragment} from "react";
import {Briefcase, GraduationCap, Lock, ShieldCheck} from "lucide-react";
import {Button} from "@/components/ui/button";
import type {PublicProfile} from "@/lib/landing/public-profiles";
import {getGenderLabel, getHeightLabel, toTitleCase} from "@/lib/landing/format";
import {ProfileSummaryDialog} from "./profile-summary-dialog";

export const PublicProfileCard = ({profile}: {profile: PublicProfile}) => {
    const meta = [
        profile.age ? `${profile.age} yrs` : null,
        getHeightLabel(profile.heightCm) || null,
        profile.province,
        toTitleCase(profile.maritalStatus) || null,
    ].filter(Boolean);

    const subtitle = [getGenderLabel(profile.gender), profile.caste].filter(Boolean).join(" · ");

    return (
        <article className="bg-white rounded-lg border border-[#E8E2D7] hover:border-[#C9BFA9] transition-colors p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <div
                            className="w-12 h-12 rounded-md bg-[#F3ECE1] border border-[#E2D8C8] text-primary font-editorial font-semibold text-base flex items-center justify-center shrink-0 select-none"
                            aria-label={`Profile initials ${profile.initials}`}
                        >
                            {profile.initials}
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#1E1B18]">
                                <span>{profile.initials}</span>
                                <span aria-hidden="true" className="text-[#B8AE9D]">·</span>
                                <span className="font-mono text-xs text-primary tabular-nums">{profile.reference}</span>
                            </div>
                            {subtitle && <div className="text-[11px] text-[#635A50] mt-0.5 truncate">{subtitle}</div>}
                        </div>
                    </div>

                    {profile.nicVerified && (
                        <span
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D] shrink-0"
                            title="National Identity Card verified by our team"
                        >
                            <ShieldCheck className="w-3.5 h-3.5"/>
                            Verified
                        </span>
                    )}
                </div>

                {meta.length > 0 && (
                    <div className="text-xs text-[#2C2621] tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1 pb-3 border-b border-[#F2ECE3]">
                        {meta.map((item, index) => (
                            <Fragment key={index}>
                                {index > 0 && <span aria-hidden="true" className="text-[#B8AE9D]">·</span>}
                                <span>{item}</span>
                            </Fragment>
                        ))}
                    </div>
                )}

                <div className="space-y-1.5 text-xs">
                    {(profile.educationDetail || profile.educationLevel) && (
                        <div className="flex items-start gap-2 text-[#1E1B18]">
                            <GraduationCap className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5"/>
                            <span className="line-clamp-1 font-medium">
                                {profile.educationDetail || profile.educationLevel}
                            </span>
                        </div>
                    )}
                    {profile.profession && (
                        <div className="flex items-start gap-2 text-[#635A50]">
                            <Briefcase className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5"/>
                            <span className="line-clamp-1">{profile.profession}</span>
                        </div>
                    )}
                </div>

                {profile.excerpt && (
                    <p className="text-xs text-[#554D45] leading-relaxed line-clamp-2">{profile.excerpt}</p>
                )}
            </div>

            <div className="pt-3 border-t border-[#F2ECE3] flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1 text-[11px] text-[#7A7065]">
                    <Lock className="w-3 h-3 text-primary"/>
                    Photo &amp; contact locked
                </span>
                <ProfileSummaryDialog profile={profile}>
                    <Button type="button" variant="outline" size="sm">
                        View summary
                    </Button>
                </ProfileSummaryDialog>
            </div>
        </article>
    );
};