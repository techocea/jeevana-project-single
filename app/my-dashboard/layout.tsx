import type {Metadata} from "next";
import {Toaster} from 'react-hot-toast';
import {SiteHeader} from "@/components/layout/site-header";
import {getCurrentUser, getCurrentUserProfile} from "@/app/actions/profile-actions";
import {redirect} from "next/navigation";
import React from "react";
import UserSidebar from "@/components/layout/user-sidebar";
import {AppRole} from "@/types";
import {getNavItems} from "@/lib/constants";
import {db} from "@/lib/db";

export const metadata: Metadata = {
    title: "My Dashboard | Jeevana Matrimony",
    description: "Manage your profile and explore matches on Jeevana.",
};

export default async function MyDashboardLayout({
                                                    children,
                                                }: Readonly<{
    children: React.ReactNode;
}>) {

    const {data: currentUser} = await getCurrentUser();
    const {data: userProfile} = await getCurrentUserProfile();

    if (!currentUser) {
        redirect("/auth?mode=login");
    }

    if (!userProfile) {
        redirect("/onboarding");
    }

    const role: AppRole = currentUser.role;
    const navItems = getNavItems(userProfile.id);

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Toaster
                position="top-center"
                reverseOrder={false}
            />
            <SiteHeader role={role} items={navItems} currentUser={currentUser}/>
            <div
                className="max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div
                    className="lg:col-span-3 lg:sticky lg:top-6 lg:self-start lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
                    <UserSidebar items={navItems}/>
                </div>
                <main suppressHydrationWarning className="lg:col-span-9 space-y-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
