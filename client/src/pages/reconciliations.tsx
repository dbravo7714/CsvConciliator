import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Play, Filter } from "lucide-react";
import ReconciliationTable from "@/components/reconciliation/reconciliation-table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Reconciliation, File, TableConfiguration } from "@shared/schema";

export default function Reconciliations() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [isNewReconciliationOpen, setIsNewReconciliationOpen] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState("");
  const [selectedTableConfigId, setSelectedTableConfigId] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: reconciliations, isLoading } = useQuery<Reconciliation[]>({
    queryKey: ["/api/reconciliations"],
  });

  const { data: files } = useQuery<File[]>({
    queryKey: ["/api/files"],
  });

  const { data: tableConfigurations } = useQuery<TableConfiguration[]>({
    queryKey: ["/api/table-configurations"],
  });

  const createReconciliationMutation = useMutation({
    mutationFn: async (data: { fileId: string; tableConfigId: string }) => {
      const response = await apiRequest("POST", "/api/reconciliations", {
        fileId: data.fileId,
        tableConfigId: data.tableConfigId,
        status: "pending",
        totalRecords: null,
        matchedRecords: null,
        errorRecords: null,
        processingTime: null,
        results: null,
        errorDetails: null,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Conciliación iniciada",
        description: "La conciliación se ha iniciado y está siendo procesada.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reconciliations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setIsNewReconciliationOpen(false);
      setSelectedFileId("");
      setSelectedTableConfigId("");
    },
    onError: (error: any) => {
      toast({
        title: "Error al iniciar conciliación",
        description: error.message || "Ha ocurrido un error al iniciar la conciliación.",
        variant: "destructive",
      });
    },
  });

  const filteredReconciliations = reconciliations?.filter(reconciliation => {
    if (statusFilter === "all") return true;
    return reconciliation.status === statusFilter;
  }) || [];

  const processedFiles = files?.filter(file => file.status === "processed") || [];
  const activeTableConfigs = tableConfigurations?.filter(config => config.status === "active") || [];

  const handleStartReconciliation = () => {
    if (!selectedFileId || !selectedTableConfigId) {
      toast({
        title: "Error de validación",
        description: "Debes seleccionar un archivo y una configuración de tabla.",
        variant: "destructive",
      });
      return;
    }

    createReconciliationMutation.mutate({
      fileId: selectedFileId,
      tableConfigId: selectedTableConfigId,
    });
  };

  const getStatusCounts = () => {
    if (!reconciliations) return { all: 0, completed: 0, processing: 0, error: 0, pending: 0 };
    
    return {
      all: reconciliations.length,
      completed: reconciliations.filter(r => r.status === "completed").length,
      processing: reconciliations.filter(r => r.status === "processing").length,
      error: reconciliations.filter(r => r.status === "error").length,
      pending: reconciliations.filter(r => r.status === "pending").length,
    };
  };

  const statusCounts = getStatusCounts();

  return (
    <>
      <Header 
        title="Conciliaciones" 
        subtitle="Gestiona y monitorea los procesos de conciliación de datos"
        actionLabel="Nueva Conciliación"
        onAction={() => setIsNewReconciliationOpen(true)}
      />
      
      <div className="p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-gray-900">{statusCounts.all}</p>
              <p className="text-sm text-gray-600">Total</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-success-600">{statusCounts.completed}</p>
              <p className="text-sm text-gray-600">Completadas</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-warning-600">{statusCounts.processing}</p>
              <p className="text-sm text-gray-600">En Proceso</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-error-600">{statusCounts.error}</p>
              <p className="text-sm text-gray-600">Con Error</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-gray-600">{statusCounts.pending}</p>
              <p className="text-sm text-gray-600">Pendientes</p>
            </CardContent>
          </Card>
        </div>

        {/* Reconciliations Table */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Historial de Conciliaciones</h3>
              <div className="flex items-center space-x-3">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48">
                    <Filter className="mr-2" size={16} />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los estados</SelectItem>
                    <SelectItem value="completed">Completadas</SelectItem>
                    <SelectItem value="processing">En proceso</SelectItem>
                    <SelectItem value="error">Con errores</SelectItem>
                    <SelectItem value="pending">Pendientes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <ReconciliationTable 
              reconciliations={filteredReconciliations} 
              isLoading={isLoading} 
            />
          </CardContent>
        </Card>

        {/* New Reconciliation Dialog */}
        <Dialog open={isNewReconciliationOpen} onOpenChange={setIsNewReconciliationOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Iniciar Nueva Conciliación</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label htmlFor="fileSelect">Seleccionar Archivo</Label>
                <Select value={selectedFileId} onValueChange={setSelectedFileId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un archivo procesado" />
                  </SelectTrigger>
                  <SelectContent>
                    {processedFiles.map((file) => (
                      <SelectItem key={file.id} value={file.id}>
                        {file.originalName} ({file.rowCount?.toLocaleString()} filas)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {processedFiles.length === 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    No hay archivos procesados disponibles
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="tableConfigSelect">Configuración de Tabla</Label>
                <Select value={selectedTableConfigId} onValueChange={setSelectedTableConfigId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una configuración de tabla" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeTableConfigs.map((config) => (
                      <SelectItem key={config.id} value={config.id}>
                        {config.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {activeTableConfigs.length === 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    No hay configuraciones de tabla activas
                  </p>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button variant="outline" onClick={() => setIsNewReconciliationOpen(false)}>
                  Cancelar
                </Button>
                <Button 
                  onClick={handleStartReconciliation}
                  disabled={!selectedFileId || !selectedTableConfigId || createReconciliationMutation.isPending}
                  className="bg-primary-600 text-white hover:bg-primary-700"
                >
                  {createReconciliationMutation.isPending ? (
                    "Iniciando..."
                  ) : (
                    <>
                      <Play className="mr-2" size={16} />
                      Iniciar Conciliación
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
