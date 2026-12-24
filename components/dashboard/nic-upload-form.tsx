"use client";

import {FormEvent, useState} from "react";
import {useRouter} from "next/navigation";
import {Loader2} from "lucide-react";
import toast from "react-hot-toast";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {createSupabaseBrowserClient} from "@/utils/supabase-client";
import {submitVerificationAction} from "@/app/actions/verification-actions";
import {z} from "zod";
import {NicImagePicker} from "@/components/dashboard/nic-image-picker";
import {VerificationNotice} from "@/components/dashboard/verification-notice";

export const NIC_BUCKET = "nic_documents";
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const EXTENSION_BY_TYPE: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
};

export const nicNumberSchema = z
    .string()
    .trim()
    .regex(/^(\d{9}[vVxX]|\d{12})$/, "Enter a valid NIC number (9 digits + V, or 12 digits).")
    .transform((value) => value.toUpperCase());

export const NicUploadForm = () => {
    const router = useRouter();
    const [idNumber, setIdNumber] = useState("");
    const [frontFile, setFrontFile] = useState<File | null>(null);
    const [backFile, setBackFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const selectFile = (setter: (file: File | null) => void) => (file: File | null) => {
        if (!file) return setter(null);

        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
            toast.error("Only PNG, JPG or WEBP images are allowed.");
            return;
        }
        if (file.size > MAX_IMAGE_BYTES) {
            toast.error("Each image must be 10MB or smaller.");
            return;
        }
        setter(file);
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const parsedNic = nicNumberSchema.safeParse(idNumber);
        if (!parsedNic.success) {
            toast.error(parsedNic.error.issues[0].message);
            return;
        }
        if (!frontFile || !backFile) {
            toast.error("Please upload both front and back images of your NIC.");
            return;
        }

        setIsUploading(true);
        const toastId = toast.loading("Uploading documents securely...");

        try {
            const supabase = createSupabaseBrowserClient();
            const {data: {user}} = await supabase.auth.getUser();
            if (!user) throw new Error("Session expired. Please log in again.");

            const stamp = Date.now();

            const uploadSide = async (side: "front" | "back", file: File) => {
                const path = `${user.id}/${side}_${stamp}.${EXTENSION_BY_TYPE[file.type]}`;
                const {error} = await supabase.storage
                    .from(NIC_BUCKET)
                    .upload(path, file, {contentType: file.type, upsert: false});

                if (error) throw new Error(`Could not upload the ${side} image. Please try again.`);
                return path;
            };

            const frontPath = await uploadSide("front", frontFile);
            const backPath = await uploadSide("back", backFile);

            const res = await submitVerificationAction({
                documentFrontUrl: frontPath,
                documentBackUrl: backPath,
                idNumber: parsedNic.data,
            });

            if (!res.success) throw new Error(res.message || "Failed to submit verification request.");

            toast.success(res.message, {id: toastId});
            router.push("/my-dashboard");
            router.refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "An unexpected error occurred.", {id: toastId});
            setIsUploading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="w-full space-y-6">
            <VerificationNotice>
                Document verification will take up to 24 hours after you submit.
            </VerificationNotice>

            <div className="space-y-2">
                <Label htmlFor="idNumber" className="text-sm font-medium text-slate-700 uppercase">
                    NIC / ID Number
                </Label>
                <Input
                    id="idNumber"
                    placeholder="e.g. 199012345678 or 901234567V"
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    className="h-11 border-slate-300 font-medium text-sm"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <NicImagePicker label="NIC Front Side" file={frontFile} onSelect={selectFile(setFrontFile)}/>
                <NicImagePicker label="NIC Back Side" file={backFile} onSelect={selectFile(setBackFile)}/>
            </div>

            <Button
                type="submit"
                size="lg"
                disabled={isUploading || !idNumber || !frontFile || !backFile}
                className="w-full"
            >
                {isUploading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                        Uploading & Submitting...
                    </>
                ) : (
                    "Submit for Verification"
                )}
            </Button>
        </form>
    );
}