CREATE TYPE "public"."residency_status" AS ENUM('CITIZEN', 'PR_VISA', 'WORK_VISA', 'STUDENT_VISA', 'ASYLUM');--> statement-breakpoint
ALTER TYPE "public"."verification_status" ADD VALUE 'not_submitted' BEFORE 'pending';--> statement-breakpoint
ALTER TABLE "partner_preferences" RENAME COLUMN "preferred_marital_status" TO "preferred_marital_statuses";--> statement-breakpoint
ALTER TABLE "profiles" RENAME COLUMN "age" TO "education_description";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "is_verified" TO "phone_verified";--> statement-breakpoint
ALTER TABLE "verifications" DROP CONSTRAINT "verifications_profile_id_unique";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "onboarding_step" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "onboarding_step" SET DEFAULT 'START'::text;--> statement-breakpoint
DROP TYPE "public"."onboarding_step";--> statement-breakpoint
CREATE TYPE "public"."onboarding_step" AS ENUM('START', 'PHYSICAL_ATTRIBUTES', 'EDUCATION_CAREER', 'ABOUT_ME', 'PARTNER_PREFERENCES', 'COMPLETED');--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "onboarding_step" SET DEFAULT 'START'::"public"."onboarding_step";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "onboarding_step" SET DATA TYPE "public"."onboarding_step" USING "onboarding_step"::"public"."onboarding_step";--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "profile_id" SET DEFAULT concat
        ('JV', nextval('profile_id_seq'));--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "residency_status" SET DATA TYPE "public"."residency_status" USING "residency_status"::"public"."residency_status";--> statement-breakpoint
ALTER TABLE "verifications" ALTER COLUMN "status" SET DEFAULT 'not_submitted';--> statement-breakpoint
ALTER TABLE "partner_preferences" ADD COLUMN "preferred_min_height" text;--> statement-breakpoint
ALTER TABLE "partner_preferences" ADD COLUMN "preferred_max_height" text;--> statement-breakpoint
ALTER TABLE "partner_preferences" ADD COLUMN "preferred_religions" text[];--> statement-breakpoint
ALTER TABLE "partner_preferences" ADD COLUMN "preferred_castes" text[];--> statement-breakpoint
ALTER TABLE "partner_preferences" ADD COLUMN "preferred_residency_statuses" text[];--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "contact" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "blood_group" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "photo_visible" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" DROP COLUMN "education_detail";