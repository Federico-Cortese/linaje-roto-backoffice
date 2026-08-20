CREATE TABLE "items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"type_id" uuid,
	"image" text NOT NULL,
	"value" integer DEFAULT 0 NOT NULL,
	"atk" integer DEFAULT 0 NOT NULL,
	"def" integer DEFAULT 0 NOT NULL,
	"fuerza" integer DEFAULT 0 NOT NULL,
	"mente" integer DEFAULT 0 NOT NULL,
	"agilidad" integer DEFAULT 0 NOT NULL,
	"hp" integer DEFAULT 0 NOT NULL,
	"mp" integer DEFAULT 0 NOT NULL,
	"passive_effect" text,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "types_name_unique" UNIQUE("name")
);
--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_type_id_types_id_fk" FOREIGN KEY ("type_id") REFERENCES "public"."types"("id") ON DELETE cascade ON UPDATE no action;