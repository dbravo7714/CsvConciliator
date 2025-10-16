CREATE TABLE "activities" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" text NOT NULL,
	"description" text NOT NULL,
	"entity_id" varchar,
	"entity_type" text,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "content_ids" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contenido" text NOT NULL,
	"descripcion" text,
	"short_code_id" varchar,
	"activo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "files" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"filename" text NOT NULL,
	"original_name" text NOT NULL,
	"size" integer NOT NULL,
	"mime_type" text NOT NULL,
	"status" text DEFAULT 'uploaded' NOT NULL,
	"uploaded_at" timestamp DEFAULT now(),
	"processed_at" timestamp,
	"row_count" integer,
	"error_message" text
);
--> statement-breakpoint
CREATE TABLE "integrador_servicios" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"integrador_id" varchar NOT NULL,
	"servicio_id" varchar NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "integrador_subservicios" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"integrador_id" varchar NOT NULL,
	"subservicio_id" varchar NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "integradores" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre_comercial" text NOT NULL,
	"esme_comercial" text,
	"esme_bancario" text,
	"is_admin" boolean DEFAULT false NOT NULL,
	"esmes_multiples" text[],
	"activo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reconciliations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"file_id" varchar NOT NULL,
	"integrador_id" varchar NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"total_records" integer,
	"matched_records" integer,
	"error_records" integer,
	"processing_time_ms" integer,
	"results" jsonb,
	"error_details" jsonb,
	"started_at" timestamp DEFAULT now(),
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "servicios" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" text NOT NULL,
	"descripcion" text,
	"activo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "servicios_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
CREATE TABLE "short_codes" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"codigo" text NOT NULL,
	"descripcion" text,
	"integrador_id" varchar,
	"servicio_id" varchar,
	"subservicio_id" varchar,
	"nombre_esme" text NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "short_codes_codigo_unique" UNIQUE("codigo")
);
--> statement-breakpoint
CREATE TABLE "subservicios" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" text NOT NULL,
	"descripcion" text,
	"servicio_id" varchar,
	"tipo_esme" text NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tipos_sms" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" text NOT NULL,
	"descripcion" text,
	"activo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "tipos_sms_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
ALTER TABLE "content_ids" ADD CONSTRAINT "content_ids_short_code_id_short_codes_id_fk" FOREIGN KEY ("short_code_id") REFERENCES "public"."short_codes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integrador_servicios" ADD CONSTRAINT "integrador_servicios_integrador_id_integradores_id_fk" FOREIGN KEY ("integrador_id") REFERENCES "public"."integradores"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integrador_servicios" ADD CONSTRAINT "integrador_servicios_servicio_id_servicios_id_fk" FOREIGN KEY ("servicio_id") REFERENCES "public"."servicios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integrador_subservicios" ADD CONSTRAINT "integrador_subservicios_integrador_id_integradores_id_fk" FOREIGN KEY ("integrador_id") REFERENCES "public"."integradores"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integrador_subservicios" ADD CONSTRAINT "integrador_subservicios_subservicio_id_subservicios_id_fk" FOREIGN KEY ("subservicio_id") REFERENCES "public"."subservicios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reconciliations" ADD CONSTRAINT "reconciliations_file_id_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."files"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reconciliations" ADD CONSTRAINT "reconciliations_integrador_id_integradores_id_fk" FOREIGN KEY ("integrador_id") REFERENCES "public"."integradores"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "short_codes" ADD CONSTRAINT "short_codes_integrador_id_integradores_id_fk" FOREIGN KEY ("integrador_id") REFERENCES "public"."integradores"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "short_codes" ADD CONSTRAINT "short_codes_servicio_id_servicios_id_fk" FOREIGN KEY ("servicio_id") REFERENCES "public"."servicios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "short_codes" ADD CONSTRAINT "short_codes_subservicio_id_subservicios_id_fk" FOREIGN KEY ("subservicio_id") REFERENCES "public"."subservicios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subservicios" ADD CONSTRAINT "subservicios_servicio_id_servicios_id_fk" FOREIGN KEY ("servicio_id") REFERENCES "public"."servicios"("id") ON DELETE no action ON UPDATE no action;