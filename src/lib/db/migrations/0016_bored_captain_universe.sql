CREATE TABLE "template_sub_categories" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"category_id" varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "template_categories" ALTER COLUMN "icon" SET DEFAULT 'Folder';--> statement-breakpoint
ALTER TABLE "template_files" ALTER COLUMN "category_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "template_files" ADD COLUMN "sub_category_id" varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE "template_sub_categories" ADD CONSTRAINT "template_sub_categories_category_id_template_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."template_categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_files" ADD CONSTRAINT "template_files_sub_category_id_template_sub_categories_id_fk" FOREIGN KEY ("sub_category_id") REFERENCES "public"."template_sub_categories"("id") ON DELETE cascade ON UPDATE no action;