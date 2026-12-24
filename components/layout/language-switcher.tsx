"use client";

import {useTransition} from "react";
import {useRouter} from "next/navigation";
import {useLocale, useTranslations} from "next-intl";
import {Globe} from "lucide-react";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {setLocale} from "@/app/actions/locale-actions";
import {LOCALES, LOCALE_LABELS} from "@/i18n/config";

export const LanguageSwitcher = ({className = ""}: {className?: string}) => {
    const locale = useLocale();
    const t = useTranslations("Language");
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const handleChange = (value: string) => {
        startTransition(async () => {
            await setLocale(value);
            router.refresh();
        });
    };

    return (
        <Select value={locale} onValueChange={handleChange} disabled={isPending}>
            <SelectTrigger
                aria-label={t("label")}
                className={`h-9 w-auto gap-1.5 rounded-full border-[#D6CDBC] bg-white text-xs text-[#2C2621] ${className}`}
            >
                <Globe className="h-4 w-4 text-primary"/>
                <SelectValue/>
            </SelectTrigger>
            <SelectContent>
                {LOCALES.map((item) => (
                    <SelectItem key={item} value={item}>
                        {LOCALE_LABELS[item]}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};