import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertFileSchema, 
  insertIntegradorSchema,
  insertServicioSchema,
  insertSubservicioSchema,
  insertShortCodeSchema,
  insertContentIdSchema,
  insertTipoSmsSchema,
  insertIntegradorServicioSchema,
  insertIntegradorSubservicioSchema,
  insertReconciliationSchema 
} from "@shared/schema";
import multer from "multer";
import { randomUUID } from "crypto";
import path from "path";

// Configure multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
      const uniqueName = `${randomUUID()}-${file.originalname}`;
      cb(null, uniqueName);
    }
  }),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Stats endpoint
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Error fetching stats" });
    }
  });

  // Files endpoints
  app.get("/api/files", async (req, res) => {
    try {
      const files = await storage.getAllFiles();
      res.json(files);
    } catch (error) {
      res.status(500).json({ message: "Error fetching files" });
    }
  });

  app.get("/api/files/:id", async (req, res) => {
    try {
      const file = await storage.getFile(req.params.id);
      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }
      res.json(file);
    } catch (error) {
      res.status(500).json({ message: "Error fetching file" });
    }
  });

  app.post("/api/files/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileData = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype,
        status: "uploaded" as const,
        rowCount: null,
        errorMessage: null,
      };

      const validatedData = insertFileSchema.parse(fileData);
      const file = await storage.createFile(validatedData);
      
      // Simulate file processing
      setTimeout(async () => {
        try {
          const rowCount = Math.floor(Math.random() * 2000) + 100; // Random row count
          await storage.updateFile(file.id, {
            status: "processed",
            processedAt: new Date(),
            rowCount,
          });
        } catch (error) {
          await storage.updateFile(file.id, {
            status: "error",
            errorMessage: "Processing failed",
          });
        }
      }, 2000);

      res.json(file);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Upload failed" });
    }
  });

  app.delete("/api/files/:id", async (req, res) => {
    try {
      await storage.deleteFile(req.params.id);
      res.json({ message: "File deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Error deleting file" });
    }
  });

  // VAS_NEGOCIO endpoints

  // Integradores
  app.get("/api/integradores", async (req, res) => {
    try {
      const integradores = await storage.getAllIntegradores();
      res.json(integradores);
    } catch (error) {
      res.status(500).json({ message: "Error fetching integradores" });
    }
  });

  app.post("/api/integradores", async (req, res) => {
    try {
      const validation = insertIntegradorSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const integrador = await storage.createIntegrador(validation.data);
      res.json(integrador);
    } catch (error) {
      res.status(500).json({ message: "Error creating integrador" });
    }
  });

  app.put("/api/integradores/:id", async (req, res) => {
    try {
      const integrador = await storage.updateIntegrador(req.params.id, req.body);
      res.json(integrador);
    } catch (error) {
      res.status(500).json({ message: "Error updating integrador" });
    }
  });

  // Servicios
  app.get("/api/servicios", async (req, res) => {
    try {
      const servicios = await storage.getAllServicios();
      res.json(servicios);
    } catch (error) {
      res.status(500).json({ message: "Error fetching servicios" });
    }
  });

  app.post("/api/servicios", async (req, res) => {
    try {
      const validation = insertServicioSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const servicio = await storage.createServicio(validation.data);
      res.json(servicio);
    } catch (error) {
      res.status(500).json({ message: "Error creating servicio" });
    }
  });

  app.put("/api/servicios/:id", async (req, res) => {
    try {
      const servicio = await storage.updateServicio(req.params.id, req.body);
      res.json(servicio);
    } catch (error) {
      res.status(500).json({ message: "Error updating servicio" });
    }
  });

  // Subservicios
  app.get("/api/subservicios", async (req, res) => {
    try {
      const subservicios = await storage.getAllSubservicios();
      res.json(subservicios);
    } catch (error) {
      res.status(500).json({ message: "Error fetching subservicios" });
    }
  });

  app.get("/api/subservicios/servicio/:servicioId", async (req, res) => {
    try {
      const subservicios = await storage.getSubserviciosByServicioId(req.params.servicioId);
      res.json(subservicios);
    } catch (error) {
      res.status(500).json({ message: "Error fetching subservicios by servicio" });
    }
  });

  app.post("/api/subservicios", async (req, res) => {
    try {
      const validation = insertSubservicioSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const subservicio = await storage.createSubservicio(validation.data);
      res.json(subservicio);
    } catch (error) {
      res.status(500).json({ message: "Error creating subservicio" });
    }
  });

  app.put("/api/subservicios/:id", async (req, res) => {
    try {
      const subservicio = await storage.updateSubservicio(req.params.id, req.body);
      res.json(subservicio);
    } catch (error) {
      res.status(500).json({ message: "Error updating subservicio" });
    }
  });

  // Short Codes
  app.get("/api/shortcodes", async (req, res) => {
    try {
      const shortCodes = await storage.getAllShortCodes();
      res.json(shortCodes);
    } catch (error) {
      res.status(500).json({ message: "Error fetching short codes" });
    }
  });

  app.post("/api/shortcodes", async (req, res) => {
    try {
      const validation = insertShortCodeSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const shortCode = await storage.createShortCode(validation.data);
      res.json(shortCode);
    } catch (error) {
      res.status(500).json({ message: "Error creating short code" });
    }
  });

  app.put("/api/shortcodes/:id", async (req, res) => {
    try {
      const shortCode = await storage.updateShortCode(req.params.id, req.body);
      res.json(shortCode);
    } catch (error) {
      res.status(500).json({ message: "Error updating short code" });
    }
  });

  // Content IDs
  app.get("/api/contentids", async (req, res) => {
    try {
      const contentIds = await storage.getAllContentIds();
      res.json(contentIds);
    } catch (error) {
      res.status(500).json({ message: "Error fetching content ids" });
    }
  });

  app.post("/api/contentids", async (req, res) => {
    try {
      const validation = insertContentIdSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const contentId = await storage.createContentId(validation.data);
      res.json(contentId);
    } catch (error) {
      res.status(500).json({ message: "Error creating content id" });
    }
  });

  app.put("/api/contentids/:id", async (req, res) => {
    try {
      const contentId = await storage.updateContentId(req.params.id, req.body);
      res.json(contentId);
    } catch (error) {
      res.status(500).json({ message: "Error updating content id" });
    }
  });

  // Tipos SMS
  app.get("/api/tipos-sms", async (req, res) => {
    try {
      const tiposSms = await storage.getAllTiposSms();
      res.json(tiposSms);
    } catch (error) {
      res.status(500).json({ message: "Error fetching tipos sms" });
    }
  });

  app.post("/api/tipos-sms", async (req, res) => {
    try {
      const validation = insertTipoSmsSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const tipoSms = await storage.createTipoSms(validation.data);
      res.json(tipoSms);
    } catch (error) {
      res.status(500).json({ message: "Error creating tipo sms" });
    }
  });

  app.put("/api/tipos-sms/:id", async (req, res) => {
    try {
      const tipoSms = await storage.updateTipoSms(req.params.id, req.body);
      res.json(tipoSms);
    } catch (error) {
      res.status(500).json({ message: "Error updating tipo sms" });
    }
  });

  // Relaciones Integrador-Servicio
  app.get("/api/integradores/:id/servicios", async (req, res) => {
    try {
      const relations = await storage.getIntegradorServicios(req.params.id);
      res.json(relations);
    } catch (error) {
      res.status(500).json({ message: "Error fetching integrador servicios" });
    }
  });

  app.post("/api/integradores/:id/servicios", async (req, res) => {
    try {
      const validation = insertIntegradorServicioSchema.safeParse({
        integradorId: req.params.id,
        servicioId: req.body.servicioId
      });
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const relation = await storage.createIntegradorServicio(validation.data);
      res.json(relation);
    } catch (error) {
      res.status(500).json({ message: "Error creating integrador servicio relation" });
    }
  });

  app.delete("/api/integradores/:integradorId/servicios/:servicioId", async (req, res) => {
    try {
      await storage.deleteIntegradorServicio(req.params.integradorId, req.params.servicioId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Error deleting integrador servicio relation" });
    }
  });

  // Relaciones Integrador-Subservicio
  app.get("/api/integradores/:id/subservicios", async (req, res) => {
    try {
      const relations = await storage.getIntegradorSubservicios(req.params.id);
      res.json(relations);
    } catch (error) {
      res.status(500).json({ message: "Error fetching integrador subservicios" });
    }
  });

  app.post("/api/integradores/:id/subservicios", async (req, res) => {
    try {
      const validation = insertIntegradorSubservicioSchema.safeParse({
        integradorId: req.params.id,
        subservicioId: req.body.subservicioId
      });
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors });
      }

      const relation = await storage.createIntegradorSubservicio(validation.data);
      res.json(relation);
    } catch (error) {
      res.status(500).json({ message: "Error creating integrador subservicio relation" });
    }
  });

  app.delete("/api/integradores/:integradorId/subservicios/:subservicioId", async (req, res) => {
    try {
      await storage.deleteIntegradorSubservicio(req.params.integradorId, req.params.subservicioId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Error deleting integrador subservicio relation" });
    }
  });

  // Reconciliations endpoints
  app.get("/api/reconciliations", async (req, res) => {
    try {
      const reconciliations = await storage.getAllReconciliations();
      res.json(reconciliations);
    } catch (error) {
      res.status(500).json({ message: "Error fetching reconciliations" });
    }
  });

  app.get("/api/reconciliations/:id", async (req, res) => {
    try {
      const reconciliation = await storage.getReconciliation(req.params.id);
      if (!reconciliation) {
        return res.status(404).json({ message: "Reconciliation not found" });
      }
      res.json(reconciliation);
    } catch (error) {
      res.status(500).json({ message: "Error fetching reconciliation" });
    }
  });

  app.post("/api/reconciliations", async (req, res) => {
    try {
      const validatedData = insertReconciliationSchema.parse(req.body);
      const reconciliation = await storage.createReconciliation(validatedData);
      
      // Simulate reconciliation processing
      setTimeout(async () => {
        try {
          const totalRecords = Math.floor(Math.random() * 1000) + 100;
          const matchedRecords = Math.floor(totalRecords * (0.7 + Math.random() * 0.25));
          const errorRecords = totalRecords - matchedRecords;
          const processingTime = Math.floor(Math.random() * 5000) + 1000; // 1-6 seconds

          await storage.updateReconciliation(reconciliation.id, {
            status: "completed",
            totalRecords,
            matchedRecords,
            errorRecords,
            processingTime,
            completedAt: new Date(),
          });
        } catch (error) {
          await storage.updateReconciliation(reconciliation.id, {
            status: "error",
            errorDetails: { message: "Processing failed" },
          });
        }
      }, 3000);

      res.json(reconciliation);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  // Activities endpoint
  app.get("/api/activities", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const activities = await storage.getRecentActivities(limit);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Error fetching activities" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
