"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowRight,
  ArrowRightLeft, Loader2,
  ShieldCogCorner,
  UserCheck,
} from "lucide-react";
import OnboardingFormFive from "@/components/forms/onboarding-five-form";
import OnboardingFormTwo from "@/components/forms/onboarding-two-form";
import OnboardingFormFour from "@/components/forms/onboarding-four-form";
import OnboardingFormThree from "@/components/forms/onboarding-three-form";
import OnboardingFormOne from "@/components/forms/onboarding-one-form";
import TitleHeader from "@/components/dashboard/title-header";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { InitialProfileData } from "@/types";
import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import UserProfileSearch from "@/components/dashboard/user-profile-search";
import { useRouter } from "next/navigation";
import { createProfileByAdmin } from "@/app/actions/profile-actions";
import toast from "react-hot-toast";

const CreateAdPage = ({ initialData }: { initialData: InitialProfileData }) => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const methods = useForm<InitialProfileData>({
    defaultValues: {
      ...initialData,
      userId: initialData?.userId || "",
      status: initialData?.status || "pending",
      mailRoutingTarget: initialData?.mailRoutingTarget || "owner",
      secondaryEmail: initialData?.secondaryEmail || "",
      createdBy: initialData?.createdBy || "self",
    }
  });

  const { watch, setValue, control } = methods;

  const selectedUserId = watch("userId");
  const mailRoutingTarget = watch("mailRoutingTarget");
  const showSecondaryEmail =
    mailRoutingTarget === "candidate" || mailRoutingTarget === "both";

  const [selectedUserName, setSelectedUserName] = useState<string | "">("");

  const handleClearUser = () => {
    setValue("userId", "");
    setSelectedUserName("");
  };

  const onSubmit = async (data: InitialProfileData) => {
    if (!data.userId) {
      toast.error("Search and select a registered user before publishing.");
      // console.log("User ID is missing:", data.userId);
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await createProfileByAdmin(data, data.userId);
      if (!result?.success) {
        toast.error(result?.error || "Failed to create the advertisement profile.");
        return;
      }
      toast.success("Profile created successfully!");
      router.push("/control-panel/reviews");
    } catch (error) {
      // console.error("[ADMIN_AD_SUBMIT_ERROR]:", error);
      toast.error("An unexpected error occurred while saving the profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2 px-4 lg:px-6">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <TitleHeader
            title="curate advertisement"
            description="Prepare and verify the editorial narrative for public distribution."
           />

          <FormProvider {...methods}>
            <form
              onSubmit={methods.handleSubmit(onSubmit)}
              className="space-y-6"
            >
              {!selectedUserId ? (
                <UserProfileSearch
                  onSelectUser={(name) => setSelectedUserName(name)}
                />
              ) : (
                <div className="bg-white border border-slate-200 rounded-lg  p-5 flex items-center justify-between shadow-sm animate-in fade-in duration-200">
                  <div className="flex items-center gap-3.5">
                    <div className="h-11 w-11 bg-pink-50 rounded-full flex items-center justify-center text-pink-600 border border-pink-100">
                      <UserCheck size={22} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Linked Account
                      </p>
                      <h4 className="text-base font-semibold text-slate-900">
                        {selectedUserName || "System User Account Connected"}
                      </h4>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        {selectedUserId}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearUser}
                  >
                    <ArrowRightLeft size={14} />
                    Change Account
                  </Button>
                </div>
              )}

              {selectedUserId && (
                <div className="space-y-8 animate-in fade-in duration-300">
                  <OnboardingFormOne
                    variant="admin"
                    initialData={initialData} />
                  
                  <OnboardingFormTwo
                      variant="admin"
                      initialData={initialData}
                  />

                  <OnboardingFormThree
                      variant="admin"
                      initialData={initialData}
                  />
                  
                  <OnboardingFormFour
                      variant="admin"
                      initialData={initialData}/>

                  <OnboardingFormFive
                      variant="admin"
                      initialData={initialData}
                  />

                  {/* SECTION 7: Admin Overrides */}
                  <section className="bg-white border border-muted-foreground/50 rounded-lg p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4 border-b border-muted-foreground  pb-2">
                      <ShieldCogCorner size={26} className="text-secondary" />
                      <h4 className="text-black font-newsreader text-xl">
                        Admin Overrides
                      </h4>
                    </div>
                    <div className="space-y-3">

                        <Label
                          htmlFor="status"
                        >
                          Matchmaking Status
                        </Label>
                        <Controller
                          name="status"
                          control={control}
                          render={({ field }) => (
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}
                            >
                              <SelectTrigger
                                id="status"
                                className="w-full bg-white shadow-sm border-slate-200"
                              >
                                <SelectValue placeholder="Select Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">
                                  Hold in Pending
                                </SelectItem>
                                <SelectItem value="approved">
                                  Instantly Approved
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        />

                    </div>
                  </section>

                  <div className="justify-end flex">
                    <Button
                      size="lg"
                      type="submit"
                      disabled={isSubmitting}
                      className="w-fit uppercase py-3 px-5 flex gap-2"
                    >
                      {isSubmitting ? <Loader2 className="animate-spin transition-all"/> :
                          <>
                        Save as Draft
                        <ArrowRight />
                      </>
                      }
                    </Button>
                  </div>
                </div>
              )}
            </form>
          </FormProvider>
        </div>
      </div>
    </div>
  );
};

export default CreateAdPage;
