"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    CardDescription,
    CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Info, Loader2, Lock } from "lucide-react";
import toast from "react-hot-toast";
import { PRICING_PACKAGES } from "@/lib/pricing-packages";

export const PricingPlans = () => {
    const router = useRouter();
    const [loadingPackageId, setLoadingPackageId] = useState<number | null>(null);

    const handleSelectPackage = async (packageId: number) => {
        setLoadingPackageId(packageId);
        let isRedirecting = false;

        try {
            const res = await fetch("/api/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ packageId }),
            });

            if (res.status === 401) {
                toast.error("Please log in to purchase a plan.");
                isRedirecting = true;
                router.push("/auth?mode=login&redirect=/pricing");
                return;
            }

            const data = await res.json().catch(() => null);

            if (!res.ok || !data?.url) {
                toast.error(data?.error || "Couldn't start checkout. Please try again.");
                return;
            }

            isRedirecting = true;
            window.location.assign(data.url);
        } catch (error) {
            console.error("[CHECKOUT_SUBMIT_ERROR]:", error);
            toast.error("Something went wrong starting checkout.");
        } finally {
            if (!isRedirecting) setLoadingPackageId(null);
        }
    };

    return (
        <main className="w-full bg-white">
            <section className="mt-12 py-10 px-6 lg:py-20 lg:px-0">
                <div className="md:max-w-5xl w-full mx-auto flex flex-col items-center justify-center">
                    <div className="text-center max-w-3xl mx-auto mb-10">
                        <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                            Membership &amp; Service Activation
                        </span>
                        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F1B18] mt-1 tracking-tight">
                            Select Your Matrimonial Membership Plan
                        </h1>
                        <p className="text-xs sm:text-sm text-[#665D52] mt-2 leading-relaxed">
                            Unlock candidate communication, mutual proposal exchanges, and discover verified families.
                        </p>

                        {/* Policy Notice */}
                        <div
                            className="mt-5 p-3.5 bg-[#FAF8F5] border border-[#E8E2D7] rounded-lg text-xs text-[#554D45] inline-flex items-start gap-2.5 text-left max-w-2xl">
                            <Info className="w-4 h-4 text-[#8E6516] shrink-0 mt-0.5"/>
                            <div>
                                <strong className="text-[#1F1B18]">Important Policy Notice:</strong>{" "}
                                &ldquo;After payment, you can access your dashboard. Your advertisement becomes
                                discoverable after staff approval.&rdquo;
                                <span className="block text-[11px] text-[#8C8375] mt-0.5">
                                    Payment grants access to candidate browsing. Advertisements are published only after our editorial staff verifies content modesty and credentials.
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="w-full grid grid-cols-1 md:grid-cols-2 mt-12 gap-8 max-w-4xl mx-auto">
                        {PRICING_PACKAGES.map((pkg) => {
                            const isRecommended = pkg.id === 2;
                            const isLoading = loadingPackageId === pkg.id;

                            return (
                                <Card
                                    key={pkg.id}
                                    className={`relative overflow-visible bg-white rounded-lg p-6 sm:p-7 flex flex-col justify-between transition-all ${
                                        isRecommended
                                            ? "border-[#8E6516] ring-2 ring-[#8E6516]/20 shadow-md"
                                            : "border-[#E8E2D7] hover:border-[#D6CDBC] shadow-2xs"
                                    }`}
                                >
                                    {isRecommended && (
                                        <div
                                            className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#8E6516] text-white px-3 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase shadow-xs whitespace-nowrap">
                                            Recommended for Families
                                        </div>
                                    )}

                                    <div>
                                        <CardHeader className="p-0 space-y-1.5">
                                            <div className="flex items-center justify-between">
                                                <CardTitle
                                                    className="font-editorial text-xl font-semibold text-[#1F1B18]">
                                                    {pkg.name}
                                                </CardTitle>
                                            </div>
                                            <p className="text-xs text-[#7A7065]">
                                                {pkg.durationDays} Days Active Registry
                                            </p>
                                            <div className="pt-2 pb-1">
                                                <span
                                                    className="font-editorial text-3xl font-semibold text-[#1F1B18] tabular-numbers">
                                                    {pkg.price}
                                                </span>
                                                <span className="text-xs text-[#8C8375] ml-1.5">
                                                    / {pkg.durationDays} days
                                                </span>
                                            </div>
                                            <CardDescription className="text-xs text-[#554D45] leading-relaxed pt-1">
                                                {pkg.description}
                                            </CardDescription>
                                        </CardHeader>

                                        <CardContent className="p-0 mt-5 pt-4 border-t border-[#F2ECE3]">
                                            <div
                                                className="text-[11px] font-semibold text-[#1F1B18] uppercase tracking-wider mb-3">
                                                Included Privileges:
                                            </div>
                                            <ul className="space-y-2.5">
                                                {pkg.inclusions.map((inc, idx) => (
                                                    <li
                                                        key={idx}
                                                        className="flex items-start gap-2 text-xs text-[#4A423A]"
                                                    >
                                                        <Check className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5"/>
                                                        <span>{inc}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </CardContent>
                                    </div>

                                    <CardFooter className="p-0 mt-6">
                                        <Button
                                            size="lg"
                                            disabled={loadingPackageId !== null}
                                            onClick={() => handleSelectPackage(pkg.id)}
                                            className={`w-full text-xs font-semibold rounded-md transition-colors ${
                                                isRecommended
                                                    ? "bg-[#8E6516] text-white hover:bg-[#775310]"
                                                    : "bg-[#F6EFE2] text-[#8E6516] hover:bg-[#EFE6D8]"
                                            }`}
                                        >
                                            {isLoading ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin mr-2"/>
                                                    Redirecting to checkout...
                                                </>
                                            ) : (
                                                `Choose ${pkg.name}`
                                            )}
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>

                    {/* Security Footer Note */}
                    <div className="mt-10 flex items-center justify-center gap-1.5 text-xs text-[#7A7065]">
                        <Lock className="w-3.5 h-3.5 text-[#15803D] shrink-0"/>
                        <span>
                            Payments are processed securely via Payments.lk (256-bit SSL encrypted).
                        </span>
                    </div>
                </div>
            </section>
        </main>
    );
};
