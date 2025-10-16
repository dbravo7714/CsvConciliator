import { 
  type File, 
  type InsertFile, 
  type Integrador,
  type InsertIntegrador,
  type Servicio,
  type InsertServicio,
  type Subservicio,
  type InsertSubservicio,
  type ShortCode,
  type InsertShortCode,
  type ContentId,
  type InsertContentId,
  type TipoSms,
  type InsertTipoSms,
  type IntegradorServicio,
  type InsertIntegradorServicio,
  type IntegradorSubservicio,
  type InsertIntegradorSubservicio,
  type Reconciliation, 
  type InsertReconciliation,
  type Activity,
  type InsertActivity
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Files
  getFile(id: string): Promise<File | undefined>;
  getAllFiles(): Promise<File[]>;
  createFile(file: InsertFile): Promise<File>;
  updateFile(id: string, updates: Partial<File>): Promise<File>;
  deleteFile(id: string): Promise<void>;

  // Integradores
  getIntegrador(id: string): Promise<Integrador | undefined>;
  getAllIntegradores(): Promise<Integrador[]>;
  createIntegrador(integrador: InsertIntegrador): Promise<Integrador>;
  updateIntegrador(id: string, updates: Partial<Integrador>): Promise<Integrador>;

  // Servicios
  getServicio(id: string): Promise<Servicio | undefined>;
  getAllServicios(): Promise<Servicio[]>;
  createServicio(servicio: InsertServicio): Promise<Servicio>;
  updateServicio(id: string, updates: Partial<Servicio>): Promise<Servicio>;

  // Subservicios
  getSubservicio(id: string): Promise<Subservicio | undefined>;
  getAllSubservicios(): Promise<Subservicio[]>;
  getSubserviciosByServicioId(servicioId: string): Promise<Subservicio[]>;
  createSubservicio(subservicio: InsertSubservicio): Promise<Subservicio>;
  updateSubservicio(id: string, updates: Partial<Subservicio>): Promise<Subservicio>;

  // Short Codes
  getShortCode(id: string): Promise<ShortCode | undefined>;
  getAllShortCodes(): Promise<ShortCode[]>;
  getShortCodesByIntegradorId(integradorId: string): Promise<ShortCode[]>;
  createShortCode(shortCode: InsertShortCode): Promise<ShortCode>;
  updateShortCode(id: string, updates: Partial<ShortCode>): Promise<ShortCode>;

  // Content IDs
  getContentId(id: string): Promise<ContentId | undefined>;
  getAllContentIds(): Promise<ContentId[]>;
  getContentIdsByShortCodeId(shortCodeId: string): Promise<ContentId[]>;
  createContentId(contentId: InsertContentId): Promise<ContentId>;
  updateContentId(id: string, updates: Partial<ContentId>): Promise<ContentId>;

  // Tipos SMS
  getTipoSms(id: string): Promise<TipoSms | undefined>;
  getAllTiposSms(): Promise<TipoSms[]>;
  createTipoSms(tipoSms: InsertTipoSms): Promise<TipoSms>;
  updateTipoSms(id: string, updates: Partial<TipoSms>): Promise<TipoSms>;

  // Relaciones Integrador-Servicio
  getIntegradorServicios(integradorId: string): Promise<IntegradorServicio[]>;
  createIntegradorServicio(relation: InsertIntegradorServicio): Promise<IntegradorServicio>;
  deleteIntegradorServicio(integradorId: string, servicioId: string): Promise<void>;

  // Relaciones Integrador-Subservicio
  getIntegradorSubservicios(integradorId: string): Promise<IntegradorSubservicio[]>;
  createIntegradorSubservicio(relation: InsertIntegradorSubservicio): Promise<IntegradorSubservicio>;
  deleteIntegradorSubservicio(integradorId: string, subservicioId: string): Promise<void>;

  // Reconciliations
  getReconciliation(id: string): Promise<Reconciliation | undefined>;
  getAllReconciliations(): Promise<Reconciliation[]>;
  getReconciliationsByFileId(fileId: string): Promise<Reconciliation[]>;
  createReconciliation(reconciliation: InsertReconciliation): Promise<Reconciliation>;
  updateReconciliation(id: string, updates: Partial<Reconciliation>): Promise<Reconciliation>;

  // Activities
  getRecentActivities(limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;

  // Stats
  getStats(): Promise<{
    processedFiles: number;
    successfulReconciliations: number;
    errorsDetected: number;
    avgProcessTime: string;
  }>;
}

export class MemStorage implements IStorage {
  private files: Map<string, File>;
  private integradores: Map<string, Integrador>;
  private servicios: Map<string, Servicio>;
  private subservicios: Map<string, Subservicio>;
  private shortCodes: Map<string, ShortCode>;
  private contentIds: Map<string, ContentId>;
  private tiposSms: Map<string, TipoSms>;
  private integradorServicios: Map<string, IntegradorServicio>;
  private integradorSubservicios: Map<string, IntegradorSubservicio>;
  private reconciliations: Map<string, Reconciliation>;
  private activities: Map<string, Activity>;

  constructor() {
    this.files = new Map();
    this.integradores = new Map();
    this.servicios = new Map();
    this.subservicios = new Map();
    this.shortCodes = new Map();
    this.contentIds = new Map();
    this.tiposSms = new Map();
    this.integradorServicios = new Map();
    this.integradorSubservicios = new Map();
    this.reconciliations = new Map();
    this.activities = new Map();
    
    // Initialize with default services
    this.initializeDefaultData();
  }

  private async initializeDefaultData() {
    // Create default services
    const smsService = await this.createServicio({
      nombre: "SMS",
      descripcion: "Servicio de mensajes SMS",
      activo: true
    });

    const portalService = await this.createServicio({
      nombre: "PORTAL",
      descripcion: "Servicio de portal web",
      activo: true
    });
  }

  // Files
  async getFile(id: string): Promise<File | undefined> {
    return this.files.get(id);
  }

  async getAllFiles(): Promise<File[]> {
    return Array.from(this.files.values()).sort((a, b) => 
      new Date(b.uploadedAt || 0).getTime() - new Date(a.uploadedAt || 0).getTime()
    );
  }

  async createFile(insertFile: InsertFile): Promise<File> {
    const id = randomUUID();
    const file: File = {
      ...insertFile,
      id,
      status: insertFile.status || "uploaded",
      uploadedAt: new Date(),
      processedAt: null,
    };
    this.files.set(id, file);
    
    await this.createActivity({
      type: "file_upload",
      description: `Archivo ${file.originalName} cargado exitosamente`,
      entityId: id,
      entityType: "files",
    });

    return file;
  }

  async updateFile(id: string, updates: Partial<File>): Promise<File> {
    const file = this.files.get(id);
    if (!file) throw new Error("File not found");
    
    const updatedFile = { ...file, ...updates };
    this.files.set(id, updatedFile);
    return updatedFile;
  }

  async deleteFile(id: string): Promise<void> {
    this.files.delete(id);
  }

  // Integradores
  async getIntegrador(id: string): Promise<Integrador | undefined> {
    return this.integradores.get(id);
  }

  async getAllIntegradores(): Promise<Integrador[]> {
    return Array.from(this.integradores.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async createIntegrador(insertIntegrador: InsertIntegrador): Promise<Integrador> {
    // Validar unicidad de nombres ESME
    await this.validateEsmeUniqueness(insertIntegrador);
    
    const id = randomUUID();
    const integrador: Integrador = {
      ...insertIntegrador,
      id,
      esmeComercial: insertIntegrador.esmeComercial || null,
      esmeBancario: insertIntegrador.esmeBancario || null,
      esmesMultiples: insertIntegrador.esmesMultiples || null,
      isAdmin: insertIntegrador.isAdmin || false,
      activo: insertIntegrador.activo !== undefined ? insertIntegrador.activo : true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.integradores.set(id, integrador);

    await this.createActivity({
      type: "integrador_created",
      description: `Nuevo integrador '${integrador.nombreComercial}' creado`,
      entityId: id,
      entityType: "integradores",
    });

    return integrador;
  }

  // Validar que los nombres ESME sean únicos
  private async validateEsmeUniqueness(insertIntegrador: InsertIntegrador, excludeId?: string): Promise<void> {
    const allIntegradores = Array.from(this.integradores.values());
    const existingIntegradores = excludeId 
      ? allIntegradores.filter(i => i.id !== excludeId)
      : allIntegradores;

    // Verificar ESME comercial
    if (insertIntegrador.esmeComercial) {
      const existingComercial = existingIntegradores.find(i => 
        i.esmeComercial === insertIntegrador.esmeComercial ||
        (i.esmesMultiples && i.esmesMultiples.includes(insertIntegrador.esmeComercial))
      );
      if (existingComercial) {
        throw new Error(`El nombre ESME comercial '${insertIntegrador.esmeComercial}' ya está en uso por el integrador '${existingComercial.nombreComercial}'`);
      }
    }

    // Verificar ESME bancario
    if (insertIntegrador.esmeBancario) {
      const existingBancario = existingIntegradores.find(i => 
        i.esmeBancario === insertIntegrador.esmeBancario ||
        (i.esmesMultiples && i.esmesMultiples.includes(insertIntegrador.esmeBancario))
      );
      if (existingBancario) {
        throw new Error(`El nombre ESME bancario '${insertIntegrador.esmeBancario}' ya está en uso por el integrador '${existingBancario.nombreComercial}'`);
      }
    }

    // Verificar ESMEs múltiples (para admin)
    if (insertIntegrador.esmesMultiples) {
      for (const esme of insertIntegrador.esmesMultiples) {
        const existingEsme = existingIntegradores.find(i => 
          i.esmeComercial === esme || 
          i.esmeBancario === esme ||
          (i.esmesMultiples && i.esmesMultiples.includes(esme))
        );
        if (existingEsme) {
          throw new Error(`El nombre ESME '${esme}' ya está en uso por el integrador '${existingEsme.nombreComercial}'`);
        }
      }
    }
  }

  async updateIntegrador(id: string, updates: Partial<Integrador>): Promise<Integrador> {
    const integrador = this.integradores.get(id);
    if (!integrador) throw new Error("Integrador not found");
    
    // Validar unicidad de nombres ESME si se están actualizando
    if (updates.esmeComercial || updates.esmeBancario || updates.esmesMultiples) {
      const dataToValidate = { ...integrador, ...updates };
      await this.validateEsmeUniqueness(dataToValidate as InsertIntegrador, id);
    }
    
    const updatedIntegrador = { ...integrador, ...updates, updatedAt: new Date() };
    this.integradores.set(id, updatedIntegrador);
    return updatedIntegrador;
  }

  // Servicios
  async getServicio(id: string): Promise<Servicio | undefined> {
    return this.servicios.get(id);
  }

  async getAllServicios(): Promise<Servicio[]> {
    return Array.from(this.servicios.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async createServicio(insertServicio: InsertServicio): Promise<Servicio> {
    const id = randomUUID();
    const servicio: Servicio = {
      ...insertServicio,
      id,
      activo: insertServicio.activo !== undefined ? insertServicio.activo : true,
      descripcion: insertServicio.descripcion || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.servicios.set(id, servicio);

    await this.createActivity({
      type: "servicio_created",
      description: `Nuevo servicio '${servicio.nombre}' creado`,
      entityId: id,
      entityType: "servicios",
    });

    return servicio;
  }

  async updateServicio(id: string, updates: Partial<Servicio>): Promise<Servicio> {
    const servicio = this.servicios.get(id);
    if (!servicio) throw new Error("Servicio not found");
    
    const updatedServicio = { ...servicio, ...updates, updatedAt: new Date() };
    this.servicios.set(id, updatedServicio);
    return updatedServicio;
  }

  // Subservicios
  async getSubservicio(id: string): Promise<Subservicio | undefined> {
    return this.subservicios.get(id);
  }

  async getAllSubservicios(): Promise<Subservicio[]> {
    return Array.from(this.subservicios.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async getSubserviciosByServicioId(servicioId: string): Promise<Subservicio[]> {
    return Array.from(this.subservicios.values())
      .filter(s => s.servicioId === servicioId)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async createSubservicio(insertSubservicio: InsertSubservicio): Promise<Subservicio> {
    const id = randomUUID();
    const subservicio: Subservicio = {
      ...insertSubservicio,
      id,
      activo: insertSubservicio.activo !== undefined ? insertSubservicio.activo : true,
      descripcion: insertSubservicio.descripcion || null,
      servicioId: insertSubservicio.servicioId || null,
      tipoEsme: insertSubservicio.tipoEsme,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.subservicios.set(id, subservicio);

    await this.createActivity({
      type: "subservicio_created",
      description: `Nuevo subservicio '${subservicio.nombre}' creado`,
      entityId: id,
      entityType: "subservicios",
    });

    return subservicio;
  }

  async updateSubservicio(id: string, updates: Partial<Subservicio>): Promise<Subservicio> {
    const subservicio = this.subservicios.get(id);
    if (!subservicio) throw new Error("Subservicio not found");
    
    const updatedSubservicio = { ...subservicio, ...updates, updatedAt: new Date() };
    this.subservicios.set(id, updatedSubservicio);
    return updatedSubservicio;
  }

  // Short Codes
  async getShortCode(id: string): Promise<ShortCode | undefined> {
    return this.shortCodes.get(id);
  }

  async getAllShortCodes(): Promise<ShortCode[]> {
    return Array.from(this.shortCodes.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async getShortCodesByIntegradorId(integradorId: string): Promise<ShortCode[]> {
    return Array.from(this.shortCodes.values())
      .filter(sc => sc.integradorId === integradorId)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async createShortCode(insertShortCode: InsertShortCode): Promise<ShortCode> {
    const id = randomUUID();
    const shortCode: ShortCode = {
      ...insertShortCode,
      id,
      activo: insertShortCode.activo !== undefined ? insertShortCode.activo : true,
      descripcion: insertShortCode.descripcion || null,
      integradorId: insertShortCode.integradorId || null,
      servicioId: insertShortCode.servicioId || null,
      subservicioId: insertShortCode.subservicioId || null,
      nombreEsme: insertShortCode.nombreEsme,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.shortCodes.set(id, shortCode);

    await this.createActivity({
      type: "shortcode_created",
      description: `Nuevo short code '${shortCode.codigo}' creado`,
      entityId: id,
      entityType: "shortCodes",
    });

    return shortCode;
  }

  async updateShortCode(id: string, updates: Partial<ShortCode>): Promise<ShortCode> {
    const shortCode = this.shortCodes.get(id);
    if (!shortCode) throw new Error("Short Code not found");
    
    const updatedShortCode = { ...shortCode, ...updates, updatedAt: new Date() };
    this.shortCodes.set(id, updatedShortCode);
    return updatedShortCode;
  }

  // Content IDs
  async getContentId(id: string): Promise<ContentId | undefined> {
    return this.contentIds.get(id);
  }

  async getAllContentIds(): Promise<ContentId[]> {
    return Array.from(this.contentIds.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async getContentIdsByShortCodeId(shortCodeId: string): Promise<ContentId[]> {
    return Array.from(this.contentIds.values())
      .filter(ci => ci.shortCodeId === shortCodeId)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async createContentId(insertContentId: InsertContentId): Promise<ContentId> {
    const id = randomUUID();
    const contentId: ContentId = {
      ...insertContentId,
      id,
      activo: insertContentId.activo !== undefined ? insertContentId.activo : true,
      descripcion: insertContentId.descripcion || null,
      shortCodeId: insertContentId.shortCodeId || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.contentIds.set(id, contentId);

    await this.createActivity({
      type: "contentid_created",
      description: `Nuevo content id '${contentId.contenido}' creado`,
      entityId: id,
      entityType: "contentIds",
    });

    return contentId;
  }

  async updateContentId(id: string, updates: Partial<ContentId>): Promise<ContentId> {
    const contentId = this.contentIds.get(id);
    if (!contentId) throw new Error("Content ID not found");
    
    const updatedContentId = { ...contentId, ...updates, updatedAt: new Date() };
    this.contentIds.set(id, updatedContentId);
    return updatedContentId;
  }

  // Tipos SMS
  async getTipoSms(id: string): Promise<TipoSms | undefined> {
    return this.tiposSms.get(id);
  }

  async getAllTiposSms(): Promise<TipoSms[]> {
    return Array.from(this.tiposSms.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async createTipoSms(insertTipoSms: InsertTipoSms): Promise<TipoSms> {
    const id = randomUUID();
    const tipoSms: TipoSms = {
      ...insertTipoSms,
      id,
      activo: insertTipoSms.activo !== undefined ? insertTipoSms.activo : true,
      descripcion: insertTipoSms.descripcion || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.tiposSms.set(id, tipoSms);

    await this.createActivity({
      type: "tiposms_created",
      description: `Nuevo tipo SMS '${tipoSms.nombre}' creado`,
      entityId: id,
      entityType: "tiposSms",
    });

    return tipoSms;
  }

  async updateTipoSms(id: string, updates: Partial<TipoSms>): Promise<TipoSms> {
    const tipoSms = this.tiposSms.get(id);
    if (!tipoSms) throw new Error("Tipo SMS not found");
    
    const updatedTipoSms = { ...tipoSms, ...updates, updatedAt: new Date() };
    this.tiposSms.set(id, updatedTipoSms);
    return updatedTipoSms;
  }

  // Relaciones Integrador-Servicio
  async getIntegradorServicios(integradorId: string): Promise<IntegradorServicio[]> {
    return Array.from(this.integradorServicios.values())
      .filter(is => is.integradorId === integradorId);
  }

  async createIntegradorServicio(insertRelation: InsertIntegradorServicio): Promise<IntegradorServicio> {
    const id = randomUUID();
    const relation: IntegradorServicio = {
      ...insertRelation,
      id,
      createdAt: new Date(),
    };
    this.integradorServicios.set(id, relation);
    return relation;
  }

  async deleteIntegradorServicio(integradorId: string, servicioId: string): Promise<void> {
    const relationToDelete = Array.from(this.integradorServicios.entries())
      .find(([_, relation]) => relation.integradorId === integradorId && relation.servicioId === servicioId);
    
    if (relationToDelete) {
      this.integradorServicios.delete(relationToDelete[0]);
    }
  }

  // Relaciones Integrador-Subservicio
  async getIntegradorSubservicios(integradorId: string): Promise<IntegradorSubservicio[]> {
    return Array.from(this.integradorSubservicios.values())
      .filter(is => is.integradorId === integradorId);
  }

  async createIntegradorSubservicio(insertRelation: InsertIntegradorSubservicio): Promise<IntegradorSubservicio> {
    const id = randomUUID();
    const relation: IntegradorSubservicio = {
      ...insertRelation,
      id,
      createdAt: new Date(),
    };
    this.integradorSubservicios.set(id, relation);
    return relation;
  }

  async deleteIntegradorSubservicio(integradorId: string, subservicioId: string): Promise<void> {
    const relationToDelete = Array.from(this.integradorSubservicios.entries())
      .find(([_, relation]) => relation.integradorId === integradorId && relation.subservicioId === subservicioId);
    
    if (relationToDelete) {
      this.integradorSubservicios.delete(relationToDelete[0]);
    }
  }

  // Table Configurations
  async getTableConfiguration(id: string): Promise<TableConfiguration | undefined> {
    return this.tableConfigurations.get(id);
  }

  async getAllTableConfigurations(): Promise<TableConfiguration[]> {
    return Array.from(this.tableConfigurations.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async createTableConfiguration(insertConfig: InsertTableConfiguration): Promise<TableConfiguration> {
    const id = randomUUID();
    const config: TableConfiguration = {
      ...insertConfig,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.tableConfigurations.set(id, config);

    await this.createActivity({
      type: "table_config",
      description: `Nueva configuración de tabla '${config.name}' creada`,
      entityId: id,
      entityType: "tableConfigurations",
    });

    return config;
  }

  async updateTableConfiguration(id: string, updates: Partial<TableConfiguration>): Promise<TableConfiguration> {
    const config = this.tableConfigurations.get(id);
    if (!config) throw new Error("Table configuration not found");
    
    const updatedConfig = { ...config, ...updates, updatedAt: new Date() };
    this.tableConfigurations.set(id, updatedConfig);
    return updatedConfig;
  }

  async deleteTableConfiguration(id: string): Promise<void> {
    this.tableConfigurations.delete(id);
  }

  // Reconciliations
  async getReconciliation(id: string): Promise<Reconciliation | undefined> {
    return this.reconciliations.get(id);
  }

  async getAllReconciliations(): Promise<Reconciliation[]> {
    return Array.from(this.reconciliations.values()).sort((a, b) => 
      new Date(b.startedAt || 0).getTime() - new Date(a.startedAt || 0).getTime()
    );
  }

  async getReconciliationsByFileId(fileId: string): Promise<Reconciliation[]> {
    return Array.from(this.reconciliations.values())
      .filter(r => r.fileId === fileId)
      .sort((a, b) => new Date(b.startedAt || 0).getTime() - new Date(a.startedAt || 0).getTime());
  }

  async createReconciliation(insertReconciliation: InsertReconciliation): Promise<Reconciliation> {
    const id = randomUUID();
    const reconciliation: Reconciliation = {
      ...insertReconciliation,
      id,
      status: insertReconciliation.status || "pending",
      startedAt: new Date(),
      completedAt: null,
    };
    this.reconciliations.set(id, reconciliation);
    return reconciliation;
  }

  async updateReconciliation(id: string, updates: Partial<Reconciliation>): Promise<Reconciliation> {
    const reconciliation = this.reconciliations.get(id);
    if (!reconciliation) throw new Error("Reconciliation not found");
    
    const updatedReconciliation = { ...reconciliation, ...updates };
    this.reconciliations.set(id, updatedReconciliation);

    // Create activity for completed reconciliations
    if (updates.status === "completed" && updates.totalRecords) {
      await this.createActivity({
        type: "reconciliation_complete",
        description: `Conciliación completada: ${updates.totalRecords} registros procesados`,
        entityId: id,
        entityType: "reconciliations",
      });
    }

    return updatedReconciliation;
  }

  // Activities
  async getRecentActivities(limit = 10): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = {
      ...insertActivity,
      id,
      entityId: insertActivity.entityId || null,
      entityType: insertActivity.entityType || null,
      createdAt: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  // Stats
  async getStats(): Promise<{
    processedFiles: number;
    successfulReconciliations: number;
    errorsDetected: number;
    avgProcessTime: string;
  }> {
    const allFiles = Array.from(this.files.values());
    const allReconciliations = Array.from(this.reconciliations.values());
    
    const processedFiles = allFiles.filter(f => f.status === "processed").length;
    const successfulReconciliations = allReconciliations.filter(r => r.status === "completed").length;
    const errorRecords = allReconciliations.reduce((sum, r) => sum + (r.errorRecords || 0), 0);
    
    const completedReconciliations = allReconciliations.filter(r => r.processingTime);
    const avgProcessTime = completedReconciliations.length > 0
      ? (completedReconciliations.reduce((sum, r) => sum + (r.processingTime || 0), 0) / completedReconciliations.length / 1000).toFixed(1) + "s"
      : "0s";

    return {
      processedFiles,
      successfulReconciliations,
      errorsDetected: errorRecords,
      avgProcessTime,
    };
  }
}

export const storage = new MemStorage();
