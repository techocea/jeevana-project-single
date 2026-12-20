"use client";

import {useEffect, useMemo} from "react";
import {CheckCircle2, UploadCloud, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";

interface NicImagePickerProps {
    label: string;
    file: File | null;
    onSelect: (file: File | null) => void;
}

export const NicImagePicker = ({label, file, onSelect}: NicImagePickerProps) => {
    const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    return (
        <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-700 uppercase">{label}</Label>
            {file && previewUrl ? (
                <div className="relative h-48 rounded-xl border-2 border-emerald-500/80 bg-slate-900/5 p-2 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={previewUrl} alt={`${label} preview`} className="w-full h-full object-cover rounded-lg"/>
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400"/>
                        <span className="truncate max-w-[120px]">{file.name}</span>
                    </div>
                    <Button
                        type="button"
                        size="icon"
                        variant="destructive"
                        onClick={() => onSelect(null)}
                        className="absolute top-3 right-3"
                    >
                        <X className="h-4 w-4"/>
                    </Button>
                </div>
            ) : (
                <label className="group flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dotted border-slate-300 bg-white cursor-pointer p-4 text-center transition-all">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 group-hover:bg-emerald-100 transition-colors mb-2">
                        <UploadCloud className="h-5 w-5 text-slate-400 group-hover:text-emerald-600"/>
                    </div>
                    <span className="text-xs font-semibold text-slate-700">Click to upload</span>
                    <span className="text-[11px] text-slate-400 mt-1">PNG, JPG or WEBP (max 10MB)</span>
                    <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                            onSelect(e.target.files?.[0] ?? null);
                            e.target.value = "";
                        }}
                    />
                </label>
            )}
        </div>
    );
};