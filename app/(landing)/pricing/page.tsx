"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    CardDescription,
    CardFooter,
} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {CircleCheck, CircleX, Loader2} from "lucide-react";
import toast from "react-hot-toast";
import {PRICING_PACKAGES} from "@/lib/pricing-packages";

const PricingPage = () => {
    const router = useRouter();
    const [loadingPackageId, setLoadingPackageId] = useState<number | null>(null);

    const handleSelectPackage = async (packageId: number) => {
        setLoadingPackageId(packageId);
        try {
            const res = await fetch("/api/checkout", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({packageId}),
            });

            if (res.status === 401) {
                toast.error("Please log in to purchase a plan.");
                router.push(`/auth?mode=login&redirect=/pricing`);
                return;
            }

            const data = await res.json();

            if (!res.ok || !data.url) {
                toast.error(data.error || "Couldn't start checkout. Please try again.");
                return;
            }

            // eslint-disable-next-line react-hooks/immutability
            window.location.href = data.url;
        } catch (error) {
            toast.error("Something went wrong starting checkout.");
            console.error("[CHECKOUT_SUBMIT_ERROR]:", error);
            setLoadingPackageId(null);
        }
    };

    return (
        <main className="w-full bg-white">
            <section className="mt-12 py-10 px-6 lg:py-20 lg:px-0">
                <div className="md:max-w-5xl w-full mx-auto flex flex-col items-center justify-center">
                    <div className="md:max-w-2xl w-full mx-auto flex flex-col text-center gap-2">
                        <h3 className="text-black capitalize">find your soulmate</h3>
                        <p className="text-muted-foreground">
                            Curated connections and heritage-first matchmaking, tailored to
                            the legacy you wish to build together.
                        </p>
                    </div>

                    <div className="w-full mt-12 grid grid-cols-1 sm:grid-cols-2 gap-12">
                        {PRICING_PACKAGES.map((pkg) => (
                            <Card
                                key={pkg.id}
                                className={`relative overflow-visible shadow-lg flex flex-col p-6 ${pkg.id === 2
                                    ? "bg-primary/80 text-black md:scale-105"
                                    : "bg-background"
                                }`}
                            >
                                {pkg.id === 2 ? (
                                    <div
                                        className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-secondary px-4 py-1.5 text-xs font-semibold text-white shadow-sm uppercase">
                                        Most Popular
                                    </div>
                                ) : null}
                                <CardHeader className="flex flex-col gap-3 p-0">
                                    <div className="flex flex-col gap-2">
                                        <CardTitle className="text-lg font-regular font-newsreader">
                                            {pkg.name}
                                        </CardTitle>
                                        <CardDescription
                                            className={`${pkg.id === 2 ? "text-black" : "text-black/80"}`}
                                        >
                                            {pkg.description}
                                        </CardDescription>
                                    </div>
                                    <h3 className="text-4xl font-bold mt-2">
                                        {pkg.price}
                                        <span className="text-sm font-normal">/month</span>
                                    </h3>
                                </CardHeader>

                                <CardContent className="flex-1 flex flex-col px-0">
                                    <ul className="space-y-2 mb-6">
                                        {pkg.inclusions.map((inc, idx) => {
                                            const isFirstCardLastItem =
                                                pkg.id === 1 && idx === pkg.inclusions.length - 1;

                                            return (
                                                <li
                                                    key={idx}
                                                    className={`text-sm flex items-center gap-2 ${isFirstCardLastItem
                                                        ? "text-muted-foreground/70"
                                                        : ""
                                                    }`}
                                                >
                          <span>
                            {isFirstCardLastItem ? (
                                <CircleX
                                    size={18}
                                    className="text-muted-foreground"
                                />
                            ) : (
                                <CircleCheck
                                    size={18}
                                    className="text-black"
                                />
                            )}
                          </span>
                                                    {inc}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </CardContent>

                                <CardFooter className="flex flex-col px-0">
                                    <Button
                                        size="lg"
                                        variant={pkg.id === 2 ? "secondary" : "default"}
                                        className="w-full"
                                        disabled={loadingPackageId !== null}
                                        onClick={() => handleSelectPackage(pkg.id)}
                                    >
                                        {loadingPackageId === pkg.id ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                                Redirecting...
                                            </>
                                        ) : (
                                            `Select ${pkg.name}`
                                        )}
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>
        </main>
    );
};

export default PricingPage;
