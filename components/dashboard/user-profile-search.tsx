"use client";

import {useState} from "react";
import {useFormContext} from "react-hook-form";
import {Loader2, Search, UserPlus} from "lucide-react";
import toast from "react-hot-toast";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {InitialProfileData} from "@/types";
import {findOrCreateMember} from "@/app/actions/users-actions";

interface UserProfileSearchProps {
  onSelectUser: (name: string) => void;
}

const UserProfileSearch = ({onSelectUser}: UserProfileSearchProps) => {
  const {setValue} = useFormContext<InitialProfileData>();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [needsName, setNeedsName] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleLookup = async () => {
    setIsLoading(true);
    setMessage(null);

    try {
      const result = await findOrCreateMember({email, phone, fullName});

      if (!result.success) {
        if ("needsName" in result && result.needsName) setNeedsName(true);
        setMessage(result.error);
        return;
      }

      if (result.existingProfileId) {
        setMessage("This member already has a profile. Open it from the profiles list to edit it.");
        return;
      }

      setValue("userId", result.userId, {shouldDirty: true});
      onSelectUser(result.fullName || email || phone);
      toast.success(result.created ? "New member created." : "Existing member linked.");
    } catch (error) {
      console.error("[MEMBER_LOOKUP_ERROR]:", error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (!isLoading && (email.trim() || phone.trim())) handleLookup();
  };

  return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-sm">
        <div>
          <h4 className="text-base font-semibold text-slate-900">Find or create the member</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter the caller's email, phone number, or both. If they aren't registered yet, you can create
            them here.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="member-email" className="text-sm font-medium">Email</Label>
            <Input
                id="member-email"
                type="email"
                placeholder="member@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleKeyDown}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="member-phone" className="text-sm font-medium">Mobile number</Label>
            <Input
                id="member-phone"
                type="tel"
                placeholder="0771234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onKeyDown={handleKeyDown}
            />
          </div>
        </div>

        {needsName && (
            <div className="space-y-1.5 animate-in fade-in duration-200">
              <Label htmlFor="member-name" className="text-sm font-medium">Full name (new member)</Label>
              <Input
                  id="member-name"
                  placeholder="Member's full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  onKeyDown={handleKeyDown}
              />
            </div>
        )}

        {message && <p className="text-sm text-amber-700">{message}</p>}

        <Button
            type="button"
            onClick={handleLookup}
            disabled={isLoading || (!email.trim() && !phone.trim())}
        >
          {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin"/>
          ) : needsName ? (
              <UserPlus size={16}/>
          ) : (
              <Search size={16}/>
          )}
          {needsName ? "Create member & continue" : "Find member"}
        </Button>
      </div>
  );
};

export default UserProfileSearch;