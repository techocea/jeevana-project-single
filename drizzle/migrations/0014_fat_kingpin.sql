ALTER TABLE "partner_preferences" ALTER COLUMN "preferred_marital_status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "partner_preferences" ALTER COLUMN "preferred_marital_status" SET DEFAULT 'single'::text;--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "marital_status" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."marital_status";--> statement-breakpoint
CREATE TYPE "public"."marital_status" AS ENUM('single', 'divorced', 'widowed');--> statement-breakpoint
ALTER TABLE "partner_preferences" ALTER COLUMN "preferred_marital_status" SET DEFAULT 'single'::"public"."marital_status";--> statement-breakpoint
ALTER TABLE "partner_preferences" ALTER COLUMN "preferred_marital_status" SET DATA TYPE "public"."marital_status" USING "preferred_marital_status"::"public"."marital_status";--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "marital_status" SET DATA TYPE "public"."marital_status" USING "marital_status"::"public"."marital_status";--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "sub_caste" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "education_detail" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "employed_in" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "complexion" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "body_type" text;--> statement-breakpoint
ALTER TABLE "profiles" DROP COLUMN "contact";