import type {ReactNode} from "react";
import {Clock} from "lucide-react";

interface VerificationNoticeProps {
    title?: string;
    children: ReactNode;
}

export const VerificationNotice = ({title, children}: VerificationNoticeProps) => (
    <div
        role="status"
        className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm"
    >
        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"/>
        <div className="space-y-0.5">
            {title && <p className="font-semibold text-amber-900">{title}</p>}
            <p className="text-amber-800">{children}</p>
        </div>
    </div>
);