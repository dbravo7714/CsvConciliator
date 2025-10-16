import { Table, Edit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TableConfiguration } from "@shared/schema";

interface TableConfigCardProps {
  table: TableConfiguration;
  onEdit?: (table: TableConfiguration) => void;
}

export default function TableConfigCard({ table, onEdit }: TableConfigCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-success-100 text-success-800";
      case "configuring":
        return "bg-warning-100 text-warning-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Activa";
      case "configuring":
        return "Configurando";
      case "inactive":
        return "Inactiva";
      default:
        return status;
    }
  };

  const columnCount = Array.isArray(table.columns) ? table.columns.length : 0;
  const relationshipCount = Array.isArray(table.relationships) ? table.relationships.length : 0;

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow cursor-pointer">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
            <Table className="text-primary-600" size={20} />
          </div>
          <div>
            <h4 className="font-medium text-gray-900">{table.name}</h4>
            <p className="text-sm text-gray-500">
              {columnCount} columnas, {relationshipCount} relaciones
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className={getStatusColor(table.status)}>
            {getStatusText(table.status)}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-gray-600"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(table);
            }}
          >
            <Edit size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}
