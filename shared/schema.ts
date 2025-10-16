import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const files = pgTable("files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  size: integer("size").notNull(),
  mimeType: text("mime_type").notNull(),
  status: text("status").notNull().default("uploaded"), // uploaded, processing, processed, error
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  processedAt: timestamp("processed_at"),
  rowCount: integer("row_count"),
  errorMessage: text("error_message"),
});

// VAS_NEGOCIO Tables

export const integradores = pgTable("integradores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nombreComercial: text("nombre_comercial").notNull(),
  esmeComercial: text("esme_comercial"), // Nombre ESME comercial único (ej: "Comercial dan")
  esmeBancario: text("esme_bancario"),   // Nombre ESME bancario único (ej: "bancario dbank")
  isAdmin: boolean("is_admin").notNull().default(false), // Para integradores admin con múltiples ESMEs
  esmesMultiples: text("esmes_multiples").array(), // Array de nombres ESME para admin
  activo: boolean("activo").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const servicios = pgTable("servicios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nombre: text("nombre").notNull().unique(), // SMS, PORTAL
  descripcion: text("descripcion"),
  activo: boolean("activo").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const subservicios = pgTable("subservicios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nombre: text("nombre").notNull(),
  descripcion: text("descripcion"),
  servicioId: varchar("servicio_id").references(() => servicios.id),
  tipoEsme: text("tipo_esme").notNull(), // "comercial" o "bancario"
  activo: boolean("activo").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const shortCodes = pgTable("short_codes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  codigo: text("codigo").notNull().unique(),
  descripcion: text("descripcion"),
  integradorId: varchar("integrador_id").references(() => integradores.id),
  servicioId: varchar("servicio_id").references(() => servicios.id),
  subservicioId: varchar("subservicio_id").references(() => subservicios.id),
  nombreEsme: text("nombre_esme").notNull(), // Nombre ESME específico del integrador
  activo: boolean("activo").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const contentIds = pgTable("content_ids", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  contenido: text("contenido").notNull(),
  descripcion: text("descripcion"),
  shortCodeId: varchar("short_code_id").references(() => shortCodes.id),
  activo: boolean("activo").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tiposSms = pgTable("tipos_sms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nombre: text("nombre").notNull().unique(),
  descripcion: text("descripcion"),
  activo: boolean("activo").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tabla de relación muchos a muchos entre integradores y servicios
export const integradorServicios = pgTable("integrador_servicios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  integradorId: varchar("integrador_id").references(() => integradores.id).notNull(),
  servicioId: varchar("servicio_id").references(() => servicios.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Tabla de relación muchos a muchos entre integradores y subservicios
export const integradorSubservicios = pgTable("integrador_subservicios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  integradorId: varchar("integrador_id").references(() => integradores.id).notNull(),
  subservicioId: varchar("subservicio_id").references(() => subservicios.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reconciliations = pgTable("reconciliations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fileId: varchar("file_id").references(() => files.id).notNull(),
  integradorId: varchar("integrador_id").references(() => integradores.id).notNull(),
  status: text("status").notNull().default("pending"), // pending, processing, completed, error
  totalRecords: integer("total_records"),
  matchedRecords: integer("matched_records"),
  errorRecords: integer("error_records"),
  processingTime: integer("processing_time_ms"),
  results: jsonb("results"), // Detailed reconciliation results
  errorDetails: jsonb("error_details"),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // file_upload, reconciliation_complete, table_config, etc.
  description: text("description").notNull(),
  entityId: varchar("entity_id"), // ID of related entity (file, reconciliation, etc.)
  entityType: text("entity_type"), // files, reconciliations, tableConfigurations
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertFileSchema = createInsertSchema(files).omit({
  id: true,
  uploadedAt: true,
  processedAt: true,
});

export const insertIntegradorSchema = createInsertSchema(integradores).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  nombreComercial: z.string().min(1, "El nombre comercial es requerido"),
  // Validación custom para ESME
  esmeComercial: z.string().optional(),
  esmeBancario: z.string().optional(),
  esmesMultiples: z.array(z.string()).optional(),
})
  .superRefine((data, ctx) => {
    if (!data.isAdmin) {
      if (!data.esmeComercial && !data.esmeBancario) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Debe proporcionar al menos un ESME si no es admin",
          path: ["esmeComercial"],
        });
      }
    } else {
      if (!data.esmesMultiples || data.esmesMultiples.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Debe proporcionar al menos un ESME si es admin",
          path: ["esmesMultiples"],
        });
      }
    }
  });


export const insertServicioSchema = createInsertSchema(servicios).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubservicioSchema = createInsertSchema(subservicios).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  tipoEsme: z.enum(["comercial", "bancario"]),
});

export const insertShortCodeSchema = createInsertSchema(shortCodes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  nombreEsme: z.string().min(1, "El nombre ESME es requerido"),
});

export const insertContentIdSchema = createInsertSchema(contentIds).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTipoSmsSchema = createInsertSchema(tiposSms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertIntegradorServicioSchema = createInsertSchema(integradorServicios).omit({
  id: true,
  createdAt: true,
});

export const insertIntegradorSubservicioSchema = createInsertSchema(integradorSubservicios).omit({
  id: true,
  createdAt: true,
});

export const insertReconciliationSchema = createInsertSchema(reconciliations).omit({
  id: true,
  startedAt: true,
  completedAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

// Types
export type File = typeof files.$inferSelect;
export type InsertFile = z.infer<typeof insertFileSchema>;

export type Integrador = typeof integradores.$inferSelect;
export type InsertIntegrador = z.infer<typeof insertIntegradorSchema>;

export type Servicio = typeof servicios.$inferSelect;
export type InsertServicio = z.infer<typeof insertServicioSchema>;

export type Subservicio = typeof subservicios.$inferSelect;
export type InsertSubservicio = z.infer<typeof insertSubservicioSchema>;

export type ShortCode = typeof shortCodes.$inferSelect;
export type InsertShortCode = z.infer<typeof insertShortCodeSchema>;

export type ContentId = typeof contentIds.$inferSelect;
export type InsertContentId = z.infer<typeof insertContentIdSchema>;

export type TipoSms = typeof tiposSms.$inferSelect;
export type InsertTipoSms = z.infer<typeof insertTipoSmsSchema>;

export type IntegradorServicio = typeof integradorServicios.$inferSelect;
export type InsertIntegradorServicio = z.infer<typeof insertIntegradorServicioSchema>;

export type IntegradorSubservicio = typeof integradorSubservicios.$inferSelect;
export type InsertIntegradorSubservicio = z.infer<typeof insertIntegradorSubservicioSchema>;

export type Reconciliation = typeof reconciliations.$inferSelect;
export type InsertReconciliation = z.infer<typeof insertReconciliationSchema>;

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
