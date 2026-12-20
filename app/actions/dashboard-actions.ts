'use server'

import { db } from '@/lib/db'
import { orders, profiles, subscriptions, users } from '@/drizzle/schema'
import { PRICING_PACKAGES } from '@/lib/pricing-packages'
import type { SalesPeriod } from '@/components/dashboard/sales-bar-chart'
import { and, desc, eq, gt, sql } from 'drizzle-orm'

export interface DashboardStats {
    totalRevenue: number // in LKR (major units)
    salesAdsCount: number
    activeMembersCount: number
    pendingAdReviewsCount: number
}

export interface AgeDemographic {
    ageGroup: string
    count: number
}

export interface ProvinceDemographic {
    province: string
    count: number
}

export interface MonthlyMetric {
    month: string
    value: number
}

export interface TierBreakdownRow {
    packageId: number
    packageName: string
    unitPriceCents: number
    subscribers: number
    totalRevenueCents: number
}

export interface CustomerOrderRow {
    orderId: string
    customerName: string | null
    customerEmail: string | null
    packageName: string
    amountCents: number
    status: string
    paidAt: Date | null
    createdAt: Date
}

export async function getDashboardStats(): Promise<DashboardStats> {
    const now = new Date()

    const [revenueRes] = await db
        .select({
            total: sql<number>`COALESCE(SUM(${orders.amountCents}), 0)::int`,
        })
        .from(orders)
        .where(eq(orders.status, 'paid'))

    const [profilesRes] = await db
        .select({
            total: sql<number>`COUNT(*)::int`,
            pending: sql<number>`COUNT(*) FILTER (WHERE ${profiles.status} = 'pending')::int`,
        })
        .from(profiles)

    const [activeSubsRes] = await db
        .select({
            active: sql<number>`COUNT(*)::int`,
        })
        .from(subscriptions)
        .where(
            and(
                eq(subscriptions.status, 'active'),
                gt(subscriptions.expiresAt, now),
            ),
        )

    return {
        totalRevenue: Math.round((revenueRes?.total ?? 0) / 100),
        salesAdsCount: profilesRes?.total ?? 0,
        activeMembersCount: activeSubsRes?.active ?? 0,
        pendingAdReviewsCount: profilesRes?.pending ?? 0,
    }
}

export async function getAgeDemographics(): Promise<AgeDemographic[]> {
    const result = await db.execute(sql`
        SELECT 
            CASE 
                WHEN EXTRACT(YEAR FROM age(NOW(), dob)) < 25 THEN '18-24'
                WHEN EXTRACT(YEAR FROM age(NOW(), dob)) BETWEEN 25 AND 29 THEN '25-29'
                WHEN EXTRACT(YEAR FROM age(NOW(), dob)) BETWEEN 30 AND 34 THEN '30-34'
                WHEN EXTRACT(YEAR FROM age(NOW(), dob)) BETWEEN 35 AND 39 THEN '35-39'
                ELSE '40+'
            END AS "ageGroup",
            COUNT(*)::int AS count
        FROM profiles
        WHERE dob IS NOT NULL
        GROUP BY 1
        ORDER BY 1 ASC;
    `)

    const rows = (result as unknown as AgeDemographic[]) || []
    const standardGroups = ['18-24', '25-29', '30-34', '35-39', '40+']
    return standardGroups.map((group) => {
        const found = rows.find((r) => r.ageGroup === group)
        return { ageGroup: group, count: found ? Number(found.count) : 0 }
    })
}

export async function getProvinceDemographics(): Promise<ProvinceDemographic[]> {
    const result = await db.execute(sql`
        SELECT 
            COALESCE(NULLIF(TRIM(state), ''), 'Western Province') AS province,
            COUNT(*)::int AS count
        FROM profiles
        GROUP BY 1
        ORDER BY count DESC
        LIMIT 6;
    `)
    return (result as unknown as ProvinceDemographic[]) || []
}

/**
 * Real monthly sales series formatted for <SalesBarChart />.
 */
export async function getSettledRevenueMonthly(): Promise<SalesPeriod[]> {
    const result = await db.execute(sql`
        SELECT 
            TO_CHAR(COALESCE(paid_at, created_at), 'YYYY-MM') AS period,
            TO_CHAR(COALESCE(paid_at, created_at), 'Mon') AS label,
            COALESCE(SUM(amount_cents), 0)::int AS "salesMinor",
            COUNT(*)::int AS "paymentCount"
        FROM orders
        WHERE status = 'paid'
        GROUP BY 
            TO_CHAR(COALESCE(paid_at, created_at), 'YYYY-MM'),
            TO_CHAR(COALESCE(paid_at, created_at), 'Mon'),
            DATE_TRUNC('month', COALESCE(paid_at, created_at))
        ORDER BY DATE_TRUNC('month', COALESCE(paid_at, created_at)) ASC
        LIMIT 12;
    `)

    const rows = (result as unknown as SalesPeriod[]) || []
    return rows.map((row) => ({
        period: row.period,
        label: row.label,
        salesMinor: Number(row.salesMinor),
        paymentCount: Number(row.paymentCount),
    }))
}

export async function getSalesAdsMonthly(): Promise<MonthlyMetric[]> {
    const result = await db.execute(sql`
        SELECT 
            TO_CHAR(created_at, 'Mon') AS month,
            COUNT(*)::int AS value
        FROM profiles
        GROUP BY TO_CHAR(created_at, 'Mon'), DATE_TRUNC('month', created_at)
        ORDER BY DATE_TRUNC('month', created_at) ASC
        LIMIT 12;
    `)
    return (result as unknown as MonthlyMetric[]) || []
}

/**
 * Full live dataset for /control-panel/revenue (Classical & Heritage only).
 */
export async function getRevenueDashboardData() {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfYear = new Date(now.getFullYear(), 0, 1)

    const [ytdStats] = await db
        .select({
            totalCents: sql<number>`COALESCE(SUM(${orders.amountCents}), 0)::int`,
            orderCount: sql<number>`COUNT(*)::int`,
        })
        .from(orders)
        .where(
            and(
                eq(orders.status, 'paid'),
                gt(orders.paidAt, startOfYear),
            ),
        )

    const [monthStats] = await db
        .select({
            totalCents: sql<number>`COALESCE(SUM(${orders.amountCents}), 0)::int`,
        })
        .from(orders)
        .where(
            and(
                eq(orders.status, 'paid'),
                gt(orders.paidAt, startOfMonth),
            ),
        )

    const [activeSubsStats] = await db
        .select({
            activeCount: sql<number>`COUNT(*)::int`,
        })
        .from(subscriptions)
        .where(
            and(
                eq(subscriptions.status, 'active'),
                gt(subscriptions.expiresAt, now),
            ),
        )

    const [salesSeries, groupedTiers, recentOrders] = await Promise.all([
        getSettledRevenueMonthly(),
        db
            .select({
                packageId: orders.packageId,
                subscribers: sql<number>`COUNT(*)::int`,
                totalRevenueCents: sql<number>`COALESCE(SUM(${orders.amountCents}), 0)::int`,
            })
            .from(orders)
            .where(eq(orders.status, 'paid'))
            .groupBy(orders.packageId),
        db
            .select({
                orderId: orders.id,
                customerName: users.fullName,
                customerEmail: users.email,
                packageName: orders.packageName,
                amountCents: orders.amountCents,
                status: orders.status,
                paidAt: orders.paidAt,
                createdAt: orders.createdAt,
            })
            .from(orders)
            .leftJoin(users, eq(orders.userId, users.id))
            .orderBy(desc(orders.createdAt))
            .limit(50),
    ])

    const tierBreakdown: TierBreakdownRow[] = PRICING_PACKAGES.map((pkg) => {
        const match = groupedTiers.find((r) => r.packageId === pkg.id)
        return {
            packageId: pkg.id,
            packageName: pkg.name,
            unitPriceCents: pkg.amountCents,
            subscribers: Number(match?.subscribers ?? 0),
            totalRevenueCents: Number(match?.totalRevenueCents ?? 0),
        }
    })

    const totalYtdCents = Number(ytdStats?.totalCents ?? 0)
    const totalPaidOrders = Number(ytdStats?.orderCount ?? 0)
    const averageOrderValueCents =
        totalPaidOrders > 0 ? Math.round(totalYtdCents / totalPaidOrders) : 0

    return {
        kpis: {
            monthlyRevenueCents: Number(monthStats?.totalCents ?? 0),
            totalYtdCents,
            activePaidMemberships: Number(activeSubsStats?.activeCount ?? 0),
            averageOrderValueCents,
            totalPaidOrders,
        },
        salesSeries,
        tierBreakdown,
        recentOrders,
    }
}
