import {z} from "zod";
import {normalizeSlPhone} from "@/helpers/normalize-phone";

export const stepOneSchema = z.object({
    createdBy: z.enum(["self", "parent", "guardian", "sibling", "friend"]),
    fullName: z
        .string()
        .min(2, "Full name must be at least 2 characters")
        .max(255)
        .nullable()
        .optional(),
    contact: z
        .string()
        .min(9, "Valid contact number is required")
        .max(20)
        .nullable()
        .optional(),
    gender: z.enum(["male", "female"]).nullable(),
    maritalStatus: z.enum(["divorced", "widowed", "single"]).nullable(),
    dob: z.coerce
        .date()
        .max(new Date(), "Date of birth cannot be in the future")
        .nullable()
        .optional(),
    religion: z.string().max(100).nullable().optional(),
    caste: z.string().max(100).nullable().optional(),
    subCaste: z.string().max(100).nullable().optional(),
    motherTongue: z.string().max(100).nullable().optional(),
});

// Step 2 Schema: Habbits & Physical Attributes
export const stepTwoSchema = z.object({
    height: z.string().optional(),
    weight: z.string().optional(),
    smoking: z.enum(["never", "occasionally", "regularly"]).nullable().optional(),
    complexion: z.enum(["very_fair", "fair", "medium", "brown", "dark_brown", "black", "not_specified"]).nullable().optional(),
    bodyType: z.enum(["slim", "athletic", "average", "small", "not_specified"]).nullable().optional(),
    bloodGroup: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "not_specified"]).nullable().optional(),
    drinking: z
        .enum(["never", "occasionally", "regularly"])
        .nullable()
        .optional(),
    foodPreferences: z
        .enum(["vegetarian", "non_vegetarian", "vegan"])
        .nullable()
        .optional(),
    isDifferentlyAbled: z.boolean().default(false).optional(),
    differentlyAbledDetails: z.string().max(1000).nullable().optional(),
});

// Step 3 Schema: Education & Career
export const stepThreeSchema = z.object({
    educationLevel: z.string().max(100).nullable().optional(),
    educationDescription: z.string().max(100).nullable().optional(),
    profession: z.string().max(100).nullable().optional(),
    employedIn: z.string().max(100).nullable().optional(),
    annualIncomeRange: z.string().max(100).nullable().optional(),
});

// Step 4 Schema: Location Architecture - NOT SURE , NOT GIVEN IN THE EXCEL SHEET
// export const stepFourSchema = z.object({
//     country: z.string().optional(),
//     state: z.string().max(100).nullable().optional(),
//     city: z.string().max(100).nullable().optional(),
//     residencyStatus: z.enum(["CITIZEN", "PR_VISA", "WORK_VISA", "STUDENT_VISA", "ASYLUM"]).nullable().optional(),
// });

// Step 4 Schema: About me & Photograph
export const stepFourSchema = z.object({
    narrative: z
        .string()
        .min(20, "Bio introduction must be at least 20 characters")
        .max(2000)
        .nullable()
        .optional(),
    profilePic: z.url("Invalid image path location").nullable(),
    photoVisible: z.boolean(),
});

// Step 5 Schema: Partner Preferences
export const stepFiveSchema = z.object({
    preferredMinAge: z.number().int().positive().optional(),
    preferredMaxAge: z.number().int().positive().optional(),
    preferredMinHeight: z.string().optional(),
    preferredMaxHeight: z.string().optional(),
    preferredMaritalStatuses:  z.array(z.string()).default([]),
    preferredReligions: z.array(z.string()).default([]),
    preferredCastes: z.array(z.string()).default([]),
    preferredEducationLevels: z.array(z.string()).default([]),
    preferredProfessions: z.array(z.string()).default([]),
    preferredAnnualIncomeRanges: z.array(z.string()).default([]),
    preferredResidentialCountry: z.array(z.string()).default([]),
    preferredResidentialStatus: z.array(z.string()).default([]),
});


export const contactFormSchema = z.object({
    fullName: z.string().min(2, {message: "Full name is required"}),
    email: z.email({message: "Enter a valid email address"}),
    interest: z.enum(["partnership", "feedback", "create_advertisement"]),
    message: z.string().min(10, {message: "Message is required"}),
});

export const createUserByAdminSchema = z.object({
    email: z.email({message: "Enter a valid email address"}),
    fullName: z.string().min(2, "Full name required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    role: z.enum(["user", "admin"]).default("user"),
    emailConfirm: z.boolean().default(true), // Skip manual confirmation link for admin-created users
});

export const authRegisterSchema = z.object({
    fullName: z.string().min(2, {message: "Full name is required"}),
    email: z.email({message: "Enter a valid email address"}),
    phone: z
        .string()
        .min(9, "Mobile number is required")
        .refine((val) => normalizeSlPhone(val) !== null, {
            message: "Enter a valid Sri Lankan mobile number (e.g. 071XXXXXXX or +9471XXXXXXX)",
        }),
    password: z
        .string()
        .min(8, {message: "Password must be at least 8 characters"}),
});

export const authLoginSchema = z.object({
    email: z.email({message: "Enter a valid email address"}),
    password: z.string().min(8, {message: "Password is required"}),
});

export const forgotPasswordSchema = z.object({
    email: z.email({message: "Enter a valid email address"}),
});

export const completeOnboardingSchema = stepOneSchema
    .merge(stepTwoSchema)
    .merge(stepThreeSchema)
    .merge(stepFourSchema)
    .merge(stepFiveSchema)

export type OnboardingFormValues = z.infer<typeof completeOnboardingSchema>;
export type ContactFormValues = z.infer<typeof contactFormSchema>;
export type AuthRegisterValues = z.infer<typeof authRegisterSchema>;
export type AuthLoginValues = z.infer<typeof authLoginSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type CreateUserByAdminValues = z.infer<typeof createUserByAdminSchema>;
