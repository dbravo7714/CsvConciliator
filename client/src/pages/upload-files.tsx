import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, Trash2, Download, Upload } from "lucide-react";
import FileDropzone from "@/components/upload/file-dropzone";
import type { File } from "@shared/schema";

export default function UploadFiles() {
  const { data: files, isLoading } = useQuery<File[]>({
    queryKey: ["/api/files"],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "processed":
        return "bg-success-100 text-success-800";
      case "processing":
        return "bg-warning-100 text-warning-800";
      case "error":
        return "bg-error-100 text-error-800";
      case "uploaded":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "processed":
        return "Procesado";
      case "processing":
        return "Procesando";
      case "error":
        return "Error";
      case "uploaded":
        return "Cargado";
      default:
        return status;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDate = (date: string | Date | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleString("es-ES", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <Header 
        title="Cargar Archivos" 
        subtitle="Gestiona y procesa archivos CSV para conciliación"
      />
      
      <div className="p-6 space-y-6">
        {/* File Upload Section */}
        <Card>
          <CardContent className="p-6">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Subir Nuevos Archivos</h3>
              <p className="text-gray-600">Selecciona o arrastra archivos CSV para procesamiento</p>
            </div>
            <FileDropzone />
          </CardContent>
        </Card>

        {/* Files List */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Archivos Cargados</h3>
              <div className="text-sm text-gray-500">
                {files?.length || 0} archivos en total
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-48"></div>
                          <div className="h-3 bg-gray-200 rounded w-32"></div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="h-5 bg-gray-200 rounded-full w-20"></div>
                        <div className="flex space-x-2">
                          <div className="w-8 h-8 bg-gray-200 rounded"></div>
                          <div className="w-8 h-8 bg-gray-200 rounded"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : files?.length === 0 ? (
              <div className="text-center py-12">
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500 mb-2">No hay archivos cargados</p>
                <p className="text-sm text-gray-400">Comienza subiendo tu primer archivo CSV</p>
              </div>
            ) : (
              <div className="space-y-4">
                {files?.map((file) => (
                  <div key={file.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                          <FileSpreadsheet className="text-primary-600" size={24} />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{file.originalName}</h4>
                          <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                            <span>{formatFileSize(file.size)}</span>
                            <span>•</span>
                            <span>{formatDate(file.uploadedAt)}</span>
                            {file.rowCount && (
                              <>
                                <span>•</span>
                                <span>{file.rowCount.toLocaleString()} filas</span>
                              </>
                            )}
                          </div>
                          {file.errorMessage && (
                            <p className="text-sm text-error-600 mt-1">{file.errorMessage}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <Badge className={getStatusColor(file.status)}>
                          {getStatusText(file.status)}
                        </Badge>
                        
                        <div className="flex items-center space-x-2">
                          {file.status === "processed" && (
                            <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                              <Download size={16} />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" className="text-error-600 hover:text-error-900">
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
