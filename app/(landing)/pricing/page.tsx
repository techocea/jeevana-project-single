import type {Metadata} from "next";
import {PricingPlans} from "@/components/landing/pricing-plans";

export const metadata: Metadata = {
    title: "Pricing | Jeevana Matrimony",
    description: "Choose a Jeevana membership plan to send introductions and connect with verified families.",
};

export default function PricingPage() {
    return (
        <>
            <PricingPlans/>
        </>
    );
}