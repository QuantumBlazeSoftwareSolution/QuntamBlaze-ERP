CREATE TABLE "lead_activities" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"lead_id" varchar(255) NOT NULL,
	"type" varchar(50) NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"outcome" varchar(255),
	"next_action" varchar(255),
	"next_action_date" timestamp,
	"performed_by" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "priority" varchar(50) DEFAULT 'Medium' NOT NULL;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "service_type" varchar(255);--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "expected_timeline" varchar(100);--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "lost_reason" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "next_follow_up_at" timestamp;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "converted_client_id" varchar(255);--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "converted_project_id" varchar(255);--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "converted_at" timestamp;--> statement-breakpoint
ALTER TABLE "lead_activities" ADD CONSTRAINT "lead_activities_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_activities" ADD CONSTRAINT "lead_activities_performed_by_users_id_fk" FOREIGN KEY ("performed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_converted_client_id_clients_id_fk" FOREIGN KEY ("converted_client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_converted_project_id_projects_id_fk" FOREIGN KEY ("converted_project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;