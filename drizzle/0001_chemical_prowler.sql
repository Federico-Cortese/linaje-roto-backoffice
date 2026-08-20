CREATE TABLE "item_types" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "types" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "types" CASCADE;--> statement-breakpoint
ALTER TABLE "items" DROP CONSTRAINT "items_type_id_types_id_fk";
--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "id" SET DATA TYPE varchar(36);--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "id" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "name" SET DATA TYPE varchar(100);--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "type_id" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "image" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "value" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "atk" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "def" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "fuerza" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "mente" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "agilidad" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "hp" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "mp" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ALTER COLUMN "created_at" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_type_id_item_types_id_fk" FOREIGN KEY ("type_id") REFERENCES "public"."item_types"("id") ON DELETE no action ON UPDATE no action;