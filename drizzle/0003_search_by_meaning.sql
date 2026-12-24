CREATE EXTENSION IF NOT EXISTS vector;--> statement-breakpoint
CREATE TABLE "asks" (
	"id" text PRIMARY KEY NOT NULL,
	"question" text NOT NULL,
	"meaning" vector(1024) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "passages" ADD COLUMN "meaning" vector(1024);--> statement-breakpoint
ALTER TABLE "passages" ADD COLUMN "proves" text[] DEFAULT '{}' NOT NULL;