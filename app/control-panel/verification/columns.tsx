"use client";

import { Badge } from "@/components/ui/badge";
import { VerificationStatusTypes } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export type VerificationTable = {
    id: string;
    profileId: string;
    fullName: string | null;
    dob: Date | null;
    idNumber: string | null;
    createdAt: Date | null;
    status: VerificationStatusTypes;
};

export const columns: ColumnDef<VerificationTable>[] = [
    {
        accessorKey: "profileId",
        header: "AD REF",
        cell: ({ row }) => {
            const profileId = row.original.profileId;

            return (
                <span className="font-mono font-semibold text-primary">{profileId}</span>
            )
        },
    },
    {
        accessorKey: "fullName",
        header: "CANDIDATE NAME",
        cell: ({ row }) => {
            const name = row.original.fullName;
            const dob = row.original.dob;
            const idNumber = row.original.idNumber;

            const parsedDOB = dob
                ? dob instanceof Date
                    ? dob.toISOString().split("T")[0]
                    : String(dob).split("T")[0]
                : null;


            return (
                <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-black">{name}</span>
                    <div className="flex gap-2 text-xs text-muted-foreground italic">
                        <span>{idNumber}</span>
                        <br />
                        <span>{parsedDOB}</span>
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: "email",
        header: "EMAIL",
        enableHiding: true,
    },
    {
        accessorKey: "createdAt",
        header: "SUBMITTED",
        cell: ({ row }) => {
            const rowSubmittedAt = row.original.createdAt;

            const parsedSubmittedAt = rowSubmittedAt?.toISOString().split("T")[0]

            return <span className="text-xs text-muted-foreground">{parsedSubmittedAt}</span>;
        },
    },
    {
        accessorKey: "status",
        header: "STATUS",
        cell: ({ row }) => {
            const status = (row.getValue("status") as string) || "pending";

            const variants: Record<string, string> = {
                verified:
                    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 hover:bg-emerald-100",
                rejected:
                    "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400 hover:bg-rose-100",
                pending:
                    "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 hover:bg-amber-100",
            };

            return (
                <Badge
                    className={`capitalize rounded-md font-medium shadow-none ${variants[status]}`}
                >
                    {status}
                </Badge>
            );
        },
    },
    {
        accessorKey: "actions",
        header: () => <div className="text-right">ACTIONS</div>,
        cell: ({ row }) => {
            const profile = row.original;

            return (
                <div className="flex items-center gap-1 justify-end">
                    <Button variant={"outline"} asChild>
                        <Link
                            href={`/control-panel/verification/inspect/${profile.id}`}
                        >
                            <Eye size={16} /> <span>Inspect Documents</span>
                        </Link>
                    </Button>
                </div>
            );
        },
    },
];
