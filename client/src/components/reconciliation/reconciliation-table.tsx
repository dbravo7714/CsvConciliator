import { FileSpreadsheet, Eye, Download, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Reconciliation } from "@shared/schema";

interface ReconciliationTableProps {
  reconciliations: Reconciliation[];
  isLoading: boolean;
}

export default function ReconciliationTable({ reconciliations, isLoading }: ReconciliationTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-success-100 text-success-800";
      case "processing":
        return "bg-warning-100 text-warning-800";
      case "error":
        return "bg-error-100 text-error-800";
      case "pending":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Completado";
      case "processing":
        return "En proceso";
      case "error":
        return "Error";
      case "pending":
        return "Pendiente";
      default:
        return status;
    }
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

  const formatNumber = (num: number | null) => {
    if (num === null || num === undefined) return "-";
    return num.toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                  <div className="h-3 bg-gray-200 rounded w-20"></div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="h-5 bg-gray-200 rounded-full w-20"></div>
                <div className="h-4 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (reconciliations.length === 0) {
    return (
      <div className="text-center py-8">
        <FileSpreadsheet className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-gray-500">No hay conciliaciones disponibles</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Archivo</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Registros</TableHead>
            <TableHead>Coincidencias</TableHead>
            <TableHead>Errores</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reconciliations.map((reconciliation) => (
            <TableRow key={reconciliation.id} className="hover:bg-gray-50">
              <TableCell>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
                    <FileSpreadsheet className="text-primary-600" size={16} />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {reconciliation.fileId}
                    </div>
                    <div className="text-sm text-gray-500">CSV File</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge className={getStatusColor(reconciliation.status)}>
                  {getStatusText(reconciliation.status)}
                </Badge>
              </TableCell>
              <TableCell className="text-sm text-gray-900">
                {formatNumber(reconciliation.totalRecords)}
              </TableCell>
              <TableCell className="text-sm text-gray-900">
                {formatNumber(reconciliation.matchedRecords)}
              </TableCell>
              <TableCell className="text-sm text-gray-900">
                {formatNumber(reconciliation.errorRecords)}
              </TableCell>
              <TableCell className="text-sm text-gray-500">
                {formatDate(reconciliation.startedAt)}
              </TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm" className="text-primary-600 hover:text-primary-900">
                    <Eye size={16} />
                  </Button>
                  {reconciliation.status === "completed" ? (
                    <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                      <Download size={16} />
                    </Button>
                  ) : reconciliation.status === "error" ? (
                    <Button variant="ghost" size="sm" className="text-error-600 hover:text-error-900">
                      <RotateCcw size={16} />
                    </Button>
                  ) : (
                    <Button variant="ghost" size="sm" disabled>
                      <Download size={16} />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
