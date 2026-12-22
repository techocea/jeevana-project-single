"use client";

import {ArrowRight} from "lucide-react";
import {Button} from "@/components/ui/button";

export const ScrollToDirectoryButton = ({label}: {label: string}) => (
    <Button
        type="button"
        size="lg"
        variant="outline"
        className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
        onClick={() =>
            document.getElementById("community-directory")?.scrollIntoView({behavior: "smooth", block: "start"})
        }
    >
        {label}
        <ArrowRight/>
    </Button>
);