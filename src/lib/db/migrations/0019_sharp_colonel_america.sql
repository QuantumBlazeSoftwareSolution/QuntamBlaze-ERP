CREATE TABLE "call_speech_categories" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"name" varchar(120) NOT NULL,
	"description" text,
	"color" varchar(30) DEFAULT '#10B981' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_by" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "call_speech_items" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"speech_id" varchar(255) NOT NULL,
	"title" varchar(150),
	"content" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "call_speeches" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"category_id" varchar(255) NOT NULL,
	"title" varchar(255) NOT NULL,
	"summary" text,
	"default_lead_source" varchar(100) DEFAULT 'Cold Outreach' NOT NULL,
	"default_service_type" varchar(255),
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_by" varchar(255),
	"updated_by" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "call_speech_categories" ADD CONSTRAINT "call_speech_categories_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "call_speech_items" ADD CONSTRAINT "call_speech_items_speech_id_call_speeches_id_fk" FOREIGN KEY ("speech_id") REFERENCES "public"."call_speeches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "call_speeches" ADD CONSTRAINT "call_speeches_category_id_call_speech_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."call_speech_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "call_speeches" ADD CONSTRAINT "call_speeches_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "call_speeches" ADD CONSTRAINT "call_speeches_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;