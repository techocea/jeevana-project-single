import TitleHeader from "@/components/dashboard/title-header";
import {Separator} from "@/components/ui/separator";
import Breadcrumbs from "@/components/dashboard/breadcrumbs";
import { BadgeCheck } from "lucide-react";
import {getVerificationForReview} from "@/app/actions/verification-actions";
import { notFound } from "next/navigation";
import Link from "next/link";
import {Badge} from "@/components/ui/badge";
import ReviewActions from "@/components/dashboard/review-actions";

interface PageProps {
    params: Promise<{ id: string }>;
}

const STATUS_STYLES: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    verified: "bg-emerald-100 text-emerald-800",
    rejected: "bg-rose-100 text-rose-800",
};

function Field({label, value}: { label: string; value?: string | null }) {
    return (
        <div className="space-y-1">
            <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium">{value || "N/A"}</dd>
        </div>
    );
}

function DocumentCard({title, url}: { title: string; url: string | null }) {
    return (
        <div className="space-y-2">
            <h3 className="text-sm font-semibold">{title}</h3>
            <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-lg border bg-muted/30">
                {url ? (
                    <Link href={url} target="_blank" rel="noopener noreferrer" className="block w-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={title} className="max-h-[480px] w-full object-contain"/>
                    </Link>
                ) : (
                    <p className="text-sm text-muted-foreground">Not provided</p>
                )}
            </div>
        </div>
    );
}

export default async function InspectDocumentPage({params}: PageProps) {
    const {id} = await params;
    const result = await getVerificationForReview(id);

    if (!result.success || !result.data) {
        if (result.error === "Not found") notFound();
        return (
            <div className="flex items-center justify-center min-h-100 text-red-500 font-medium">
                <p>{result.error ?? "Something went wrong"}</p>
            </div>
        );
    }

    const {profile, verification} = result.data;
    const profileId = profile.id;
    const dob = profile.dob ? String(profile.dob).split("T")[0] : null;
    const submitted = new Date(verification.submittedAt).toLocaleString();


    return (
        <div className="space-y-4">
            <Breadcrumbs primaryText="Dashboard" primaryLink="control-panel" secondaryText="NIC Verification Queue"
                         secondaryLink="verification" currentPath={profileId}/>
            <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 md:gap-6">
                    <div className="flex items-end justify-between w-full">
                        <TitleHeader
                            title={profile.fullName ?? "Unnamed profile"}
                            description="Compare candidate registration fields against the scanned National Identity Card before certifying."
                        />
                        <Badge
                            className={`rounded-md font-medium shadow-none capitalize gap-1 ${STATUS_STYLES[verification.status] ?? ""}`}>
                            {verification.status === "verified" && <BadgeCheck className="h-3.5 w-3.5"/>}
                            {verification.status}
                        </Badge>
                    </div>

                    <Separator/>

                    <section className="rounded-xl border bg-card p-5">
                        <h2 className="mb-4 text-sm font-semibold">Registration details</h2>
                        <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            <Field label="Profile ID" value={profile.profileID}/>
                            <Field label="Full name" value={profile.fullName}/>
                            <Field label="Date of birth" value={dob}/>
                            <Field label="Gender" value={profile.gender}/>
                            <Field label="City" value={profile.city}/>
                            <Field label="Country" value={profile.country}/>
                            <Field label="Email" value={profile.email}/>
                            <Field label="Submitted" value={submitted}/>
                            <Field label="NIC number submitted" value={verification.idNumber}/>
                        </dl>
                    </section>

                    <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <DocumentCard title="NIC front" url={verification.frontUrl}/>
                        <DocumentCard title="NIC back" url={verification.backUrl}/>
                    </section>

                    {verification.status === "rejected" && verification.rejectionReason && (
                        <section className="rounded-xl border border-rose-200 bg-rose-50 p-4">
                            <h2 className="text-sm font-semibold text-rose-800">Rejection reason</h2>
                            <p className="mt-1 text-sm text-rose-700">{verification.rejectionReason}</p>
                        </section>
                    )}

                    {verification.status === "pending" ? (
                        <ReviewActions verificationId={verification.id}/>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            This submission has already been reviewed. A new review is possible when the member resubmits.
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}