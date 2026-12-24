CREATE TABLE "answers" (
	"id" text PRIMARY KEY NOT NULL,
	"source_id" text NOT NULL,
	"sentence" text NOT NULL,
	"found" boolean NOT NULL,
	"checked_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "visitors" (
	"day" date NOT NULL,
	"who" text NOT NULL,
	"count" integer NOT NULL,
	CONSTRAINT "visitors_day_who_pk" PRIMARY KEY("day","who")
);
--> statement-breakpoint
ALTER TABLE "sources" ADD COLUMN "place" text DEFAULT 'finland' NOT NULL;--> statement-breakpoint
ALTER TABLE "answers" ADD CONSTRAINT "answers_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE cascade ON UPDATE no action;