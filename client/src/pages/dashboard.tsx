import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, CheckCircle, AlertTriangle, Clock, Upload, ArrowUp, ArrowDown, ArrowRight, Table, Edit, Play } from "lucide-react";
import FileDropzone from "@/components/upload/file-dropzone";
import TableConfigCard from "@/components/tables/table-config-card";
import ReconciliationTable from "@/components/reconciliation/reconciliation-table";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ["/api/activities"],
  });

  const { data: tableConfigurations, isLoading: tablesLoading } = useQuery({
    queryKey: ["/api/table-configurations"],
  });

  const { data: reconciliations, isLoading: reconciliationsLoading } = useQuery({
    queryKey: ["/api/reconciliations"],
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "file_upload":
        return <Upload className="text-primary-600" size={16} />;
      case "reconciliation_complete":
        return <CheckCircle className="text-success-600" size={16} />;
      case "table_config":
        return <Table className="text-primary-600" size={16} />;
      default:
        return <AlertTriangle className="text-warning-600" size={16} />;
    }
  };

  const formatTimestamp = (timestamp: string | Date) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Hace un momento";
    if (diffInMinutes < 60) return `Hace ${diffInMinutes} minutos`;
    if (diffInMinutes < 1440) return `Hace ${Math.floor(diffInMinutes / 60)} horas`;
    return `Hace ${Math.floor(diffInMinutes / 1440)} días`;
  };

  return (
    <>
      <Header 
        title="Dashboard" 
        subtitle="Resumen general del sistema de conciliación"
        actionLabel="Cargar Archivo"
        onAction={() => {/* TODO: Open upload modal */}}
      />
      
      <div className="p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Archivos Procesados</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {statsLoading ? "..." : stats?.processedFiles || 0}
                  </p>
                  <p className="text-sm text-success-600 mt-1">
                    <ArrowUp className="inline mr-1" size={12} />
                    +12% este mes
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <FileSpreadsheet className="text-primary-600" size={24} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Conciliaciones Exitosas</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {statsLoading ? "..." : stats?.successfulReconciliations || 0}
                  </p>
                  <p className="text-sm text-success-600 mt-1">
                    <ArrowUp className="inline mr-1" size={12} />
                    +8% este mes
                  </p>
                </div>
                <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="text-success-600" size={24} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Errores Detectados</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {statsLoading ? "..." : stats?.errorsDetected || 0}
                  </p>
                  <p className="text-sm text-error-600 mt-1">
                    <ArrowDown className="inline mr-1" size={12} />
                    -15% este mes
                  </p>
                </div>
                <div className="w-12 h-12 bg-error-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="text-error-600" size={24} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tiempo de Proceso</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {statsLoading ? "..." : stats?.avgProcessTime || "0s"}
                  </p>
                  <p className="text-sm text-success-600 mt-1">
                    <ArrowDown className="inline mr-1" size={12} />
                    -5% más rápido
                  </p>
                </div>
                <div className="w-12 h-12 bg-warning-100 rounded-lg flex items-center justify-center">
                  <Clock className="text-warning-600" size={24} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* File Upload Section */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Cargar Nuevos Archivos</h3>
              <Button variant="ghost" className="text-primary-600 hover:text-primary-700">
                Ver todos <ArrowRight className="ml-1" size={16} />
              </Button>
            </div>
            <FileDropzone />
          </CardContent>
        </Card>

        {/* Recent Activities and Table Configuration */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activities */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Actividad Reciente</h3>
                <Button variant="ghost" className="text-primary-600 hover:text-primary-700">
                  Ver todas <ArrowRight className="ml-1" size={16} />
                </Button>
              </div>
              
              <div className="space-y-4">
                {activitiesLoading ? (
                  <div className="space-y-3">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="animate-pulse flex items-start space-x-3">
                        <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : activities?.length > 0 ? (
                  activities.slice(0, 4).map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatTimestamp(activity.createdAt || new Date())}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No hay actividades recientes</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Table Configuration Preview */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Configuración de Tablas</h3>
                <Button className="bg-primary-600 text-white hover:bg-primary-700">
                  <Table className="mr-2" size={16} />
                  Nueva Tabla
                </Button>
              </div>
              
              <div className="space-y-3">
                {tablesLoading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                            <div className="space-y-2">
                              <div className="h-4 bg-gray-200 rounded w-20"></div>
                              <div className="h-3 bg-gray-200 rounded w-32"></div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="h-5 bg-gray-200 rounded-full w-16"></div>
                            <div className="w-6 h-6 bg-gray-200 rounded"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : tableConfigurations?.length > 0 ? (
                  tableConfigurations.slice(0, 3).map((table) => (
                    <TableConfigCard key={table.id} table={table} />
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No hay configuraciones de tabla</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reconciliation Results */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Últimas Conciliaciones</h3>
              <div className="flex items-center space-x-3">
                <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                  <option>Todos los estados</option>
                  <option>Exitosas</option>
                  <option>Con errores</option>
                  <option>En proceso</option>
                </select>
                <Button className="bg-primary-600 text-white hover:bg-primary-700">
                  <Play className="mr-2" size={16} />
                  Nueva Conciliación
                </Button>
              </div>
            </div>

            <ReconciliationTable 
              reconciliations={reconciliations?.slice(0, 5) || []} 
              isLoading={reconciliationsLoading} 
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
