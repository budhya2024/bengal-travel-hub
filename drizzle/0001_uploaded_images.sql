CREATE TABLE "uploaded_images" (
	"id" serial PRIMARY KEY NOT NULL,
	"url" text NOT NULL,
	"provider" text NOT NULL,
	"file_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "uploaded_images_url_idx" ON "uploaded_images" USING btree ("url");