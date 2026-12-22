"use client";

import {FormEvent, useState} from "react";
import Link from "next/link";
import {AlertCircle, CheckCircle2, Loader2, Send} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Textarea} from "@/components/ui/textarea";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import { createContactInquiry } from "@/app/actions/contact-actions";
import { contactFormSchema, ContactFormValues } from "@/lib/validation";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";

const ContactForm = () => {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema as any),
    defaultValues: {
      fullName: "",
      email: "",
      memberProfileId: "",
      message: "",
    },
  });

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const onSubmit = async (data: ContactFormValues) => {
    setServerError(null);
    setSuccessMessage(null);

    try {
      await createContactInquiry(data);
      setSuccessMessage("Your inquiry was sent successfully.");
      reset();
    } catch (error) {
      if (error instanceof Error && (error as any).validation) {
        const validation = (error as any).validation as Record<
          string,
          string[]
        >;
        const firstMessage = Object.values(validation)
          .flat()
          .filter(Boolean)[0];
        setServerError(firstMessage ?? error.message);
      } else if (error instanceof Error) {
        setServerError(error.message);
      } else {
        setServerError("Unable to send your inquiry. Please try again.");
      }
    }
  };

  return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-1 pb-3 border-b border-[#F2ECE3]">
          <h2 className="font-editorial text-2xl font-medium text-black">Send an enquiry</h2>
          <p className="text-xs text-[#635A50]">
            Choose a topic so your message reaches the right person on our team.
          </p>
        </div>

        {serverError && (
            <div
                role="alert"
                className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0"/>
              <span>{serverError}</span>
            </div>
        )}

        {successMessage && (
            <div
                role="alert"
                className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-md flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0"/>
              <span>{successMessage}</span>
            </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="contact-full-name" >Your full name *</Label>
            <Input
                id="contact-full-name"
                autoComplete="name"
                type="text"
                placeholder="eg: Rohan Jayawardhene"
                {...register("fullName")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contact-channel" >
              Email or phone number *
            </Label>
            <Input
                id="contact-channel"
                placeholder="name@example.com or 0771234567"
                {...register("email")}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contact-member-ref" >
            Profile reference (optional)
          </Label>
          <Input
              id="contact-member-ref"
              maxLength={40}
              placeholder="eg: JV-84215 (If your question is about an existing profile)"
              {...register("memberProfileId")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contact-message" >How can we help? *</Label>
          <Textarea
              id="contact-message"
              rows={5}
              minLength={15}
              maxLength={2000}
              placeholder="Tell us your question, and the best time to call you if you would like a call back."
              {...register("message")}
          />
        </div>

        <div className="hidden" aria-hidden="true">
          <label>
            Leave this field empty
            <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
            />
          </label>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] text-[#635A50]">Your details are used only to reply to you.</span>
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin"/> : <Send/>}
            {isSubmitting ? "Sending..." : "Send enquiry"}
          </Button>
        </div>
      </form>
  );
};

export default ContactForm;
