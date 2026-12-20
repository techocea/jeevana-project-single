import {
    Banknote,
    CreditCard,
    TrendingUp,
    Users,
} from "lucide-react";
import {
    getDashboardStats,
    getRevenueDashboardData,
} from "@/app/actions/dashboard-actions";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export const revalidate = 0;

function formatRs(cents: number) {
    return `Rs. ${Math.round(cents / 100).toLocaleString("en-LK")}`;
}

function formatDate(date: Date | null) {
    if (!date) return "—";
    return new Intl.DateTimeFormat("en-LK", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date(date));
}

export default async function RevenuePage() {
    const [revenue, dashboardStats] = await Promise.all([
        getRevenueDashboardData(),
        getDashboardStats(),
    ]);

    const { kpis, tierBreakdown, recentOrders } = revenue;

    const statusBadgeVariant: Record<
        string,
        "default" | "secondary" | "destructive" | "outline"
    > = {
        paid: "default",
        pending: "secondary",
        failed: "destructive",
        cancelled: "outline",
    };

    return (
        <div className="flex flex-1 flex-col gap-6">
            {/* Header matching screenshot */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl font-serif font-bold tracking-tight text-[#1F1B18]">
                            Executive Business Overview &amp; Revenue
                        </h1>
                        <span className="inline-flex items-center rounded bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-0.5 text-[11px] font-medium text-[#047857]">
                            Admin Clearance Active
                        </span>
                    </div>
                    <p className="text-xs text-[#665D52]">
                        Real-time financial performance, membership subscriptions, and transaction settlement tracking.
                    </p>
                </div>

                <div className="text-xs text-[#665D52] pt-1">
                    Operating Currency:{" "}
                    <span className="font-mono font-semibold text-[#1F1B18]">
                        LKR (Sri Lankan Rupee)
                    </span>
                </div>
            </div>

            <Separator className="bg-[#E8E2D7]" />

            {/* 4 KPI Cards matching screenshot */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {/* 1. Monthly Run-Rate */}
                <div className="rounded-lg border border-[#E8E2D7] bg-white p-5 shadow-2xs flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-[#665D52]">
                            Monthly Run-Rate
                        </span>
                        <TrendingUp className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="text-2xl font-serif font-bold tabular-nums tracking-tight text-[#1F1B18]">
                        {formatRs(kpis.monthlyRevenueCents)}
                    </p>
                    <p className="text-[11px] font-medium text-emerald-600 flex items-center gap-1">
                        <span>↗</span> Current month settled
                    </p>
                </div>

                {/* 2. Total Collections YTD */}
                <div className="rounded-lg border border-[#E8E2D7] bg-white p-5 shadow-2xs flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-[#665D52]">
                            Total Collections YTD
                        </span>
                        <Banknote className="h-4 w-4 text-[#8E6516]" />
                    </div>
                    <p className="text-2xl font-serif font-bold tabular-nums tracking-tight text-[#1F1B18]">
                        {formatRs(kpis.totalYtdCents)}
                    </p>
                    <p className="text-[11px] text-[#665D52]">
                        Across {dashboardStats.salesAdsCount.toLocaleString("en-LK")} registered families
                    </p>
                </div>

                {/* 3. Active Paid Memberships */}
                <div className="rounded-lg border border-[#E8E2D7] bg-white p-5 shadow-2xs flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-[#665D52]">
                            Active Paid Memberships
                        </span>
                        <Users className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="text-2xl font-serif font-bold tabular-nums tracking-tight text-[#1F1B18]">
                        {kpis.activePaidMemberships.toLocaleString("en-LK")}
                    </p>
                    <p className="text-[11px] font-medium text-blue-600">
                        {kpis.totalPaidOrders.toLocaleString("en-LK")} total paid orders
                    </p>
                </div>

                {/* 4. Average Order Value */}
                <div className="rounded-lg border border-[#E8E2D7] bg-white p-5 shadow-2xs flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-[#665D52]">
                            Average Order Value
                        </span>
                        <CreditCard className="h-4 w-4 text-[#8E6516]" />
                    </div>
                    <p className="text-2xl font-serif font-bold tabular-nums tracking-tight text-[#1F1B18]">
                        {formatRs(kpis.averageOrderValueCents)}
                    </p>
                    <p className="text-[11px] text-[#665D52]">
                        Per active matrimonial plan
                    </p>
                </div>
            </div>

            {/* Revenue Breakdown by Membership Tier (matching screenshot) */}
            <div className="rounded-lg border border-[#E8E2D7] bg-white p-6 shadow-2xs space-y-4">
                <div className="space-y-1">
                    <h2 className="text-lg font-serif font-bold text-[#1F1B18]">
                        Revenue Breakdown by Membership Tier
                    </h2>
                    <p className="text-xs text-[#665D52]">
                        Distribution of paid matrimonial plans across active packages.
                    </p>
                </div>

                <div className="overflow-x-auto rounded-md border border-[#E8E2D7]">
                    <table className="w-full text-sm">
                        <thead className="bg-[#FAF8F5] text-xs font-medium text-[#665D52] border-b border-[#E8E2D7]">
                        <tr>
                            <th className="px-4 py-3 text-left">Membership Tier</th>
                            <th className="px-4 py-3 text-right">Subscribers</th>
                            <th className="px-4 py-3 text-right">Unit Price</th>
                            <th className="px-4 py-3 text-right">Total Revenue</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8E2D7]/70">
                        {tierBreakdown.map((tier) => (
                            <tr
                                key={tier.packageId}
                                className="hover:bg-[#FAF8F5]/50 transition-colors"
                            >
                                <td className="px-4 py-3.5 font-semibold text-[#1F1B18]">
                                    {tier.packageName}
                                </td>
                                <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#1F1B18]">
                                    {tier.subscribers.toLocaleString("en-LK")}
                                </td>
                                <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#665D52]">
                                    {formatRs(tier.unitPriceCents)}
                                </td>
                                <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-[#1F1B18]">
                                    {formatRs(tier.totalRevenueCents)}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Customer Purchase History Table */}
            <div className="rounded-lg border border-[#E8E2D7] bg-white p-6 shadow-2xs space-y-4">
                <div className="space-y-1">
                    <h2 className="text-lg font-serif font-bold text-[#1F1B18]">
                        Recent Customer Transactions
                    </h2>
                    <p className="text-xs text-[#665D52]">
                        Latest 50 checkout orders showing which members purchased each package.
                    </p>
                </div>

                {recentOrders.length === 0 ? (
                    <div className="rounded-md border border-dashed border-[#E8E2D7] bg-[#FAF8F5] px-4 py-10 text-center text-xs text-[#665D52]">
                        No orders recorded yet. Completed checkouts will appear here automatically.
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-md border border-[#E8E2D7]">
                        <table className="w-full text-sm">
                            <thead className="bg-[#FAF8F5] text-xs font-medium text-[#665D52] border-b border-[#E8E2D7]">
                            <tr>
                                <th className="px-4 py-3 text-left">Customer</th>
                                <th className="px-4 py-3 text-left">Package</th>
                                <th className="px-4 py-3 text-left">Status</th>
                                <th className="px-4 py-3 text-left">Date</th>
                                <th className="px-4 py-3 text-right">Amount</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E8E2D7]/70">
                            {recentOrders.map((order) => (
                                <tr
                                    key={order.orderId}
                                    className="hover:bg-[#FAF8F5]/50 transition-colors"
                                >
                                    <td className="px-4 py-3.5">
                                        <p className="font-semibold text-[#1F1B18] text-xs">
                                            {order.customerName || "Unknown Member"}
                                        </p>
                                        <p className="text-[11px] text-[#665D52]">
                                            {order.customerEmail || "—"}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3.5 text-xs text-[#554D45]">
                                        {order.packageName}
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <Badge
                                            variant={
                                                statusBadgeVariant[order.status] ??
                                                "outline"
                                            }
                                            className="capitalize text-[11px]"
                                        >
                                            {order.status}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3.5 text-xs text-[#665D52] whitespace-nowrap">
                                        {formatDate(order.paidAt ?? order.createdAt)}
                                    </td>
                                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-[#1F1B18]">
                                        {formatRs(order.amountCents)}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
