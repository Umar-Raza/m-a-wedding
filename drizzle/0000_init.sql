CREATE TABLE "guests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"family_count" integer DEFAULT 1 NOT NULL,
	"grooms" text[] NOT NULL,
	"event_keys" text[] NOT NULL,
	"phone" text,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"opened_at" timestamp with time zone,
	CONSTRAINT "guests_slug_unique" UNIQUE("slug")
);
