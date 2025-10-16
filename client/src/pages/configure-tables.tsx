import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Table, Edit, Trash2, Link, X } from "lucide-react";
import TableConfigCard from "@/components/tables/table-config-card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { TableConfiguration, InsertTableConfiguration } from "@shared/schema";

interface Column {
  name: string;
  type: string;
  required: boolean;
  primaryKey: boolean;
}

interface Relationship {
  id: string;
  sourceColumn: string;
  targetTable: string;
  targetColumn: string;
  type: string;
}

export default function ConfigureTables() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<TableConfiguration | null>(null);
  const [tableName, setTableName] = useState("");
  const [description, setDescription] = useState("");
  const [columns, setColumns] = useState<Column[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [status, setStatus] = useState<string>("configuring");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tableConfigurations, isLoading } = useQuery<TableConfiguration[]>({
    queryKey: ["/api/table-configurations"],
  });

  const createTableMutation = useMutation({
    mutationFn: async (data: InsertTableConfiguration) => {
      const response = await apiRequest("POST", "/api/table-configurations", data);
      return response.ok;
    },
    onSuccess: () => {
      toast({
        title: "Tabla creada",
        description: "La configuración de tabla se ha creado exitosamente.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/table-configurations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      resetForm();
      setIsDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error al crear tabla",
        description: error.message || "Ha ocurrido un error al crear la configuración.",
        variant: "destructive",
      });
    },
  });

  const updateTableMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<TableConfiguration> }) => {
      const response = await apiRequest("PUT", `/api/table-configurations/${id}`, data);
      return response.ok;
    },
    onSuccess: () => {
      toast({
        title: "Tabla actualizada",
        description: "La configuración de tabla se ha actualizado exitosamente.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/table-configurations"] });
      resetForm();
      setIsDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error al actualizar tabla",
        description: error.message || "Ha ocurrido un error al actualizar la configuración.",
        variant: "destructive",
      });
    },
  });

  const deleteTableMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/table-configurations/${id}`);
      return response.ok;
    },
    onSuccess: () => {
      toast({
        title: "Tabla eliminada",
        description: "La configuración de tabla se ha eliminado exitosamente.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/table-configurations"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error al eliminar tabla",
        description: error.message || "Ha ocurrido un error al eliminar la configuración.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setTableName("");
    setDescription("");
    setColumns([]);
    setRelationships([]);
    setStatus("configuring");
    setEditingTable(null);
  };

  const addColumn = () => {
    setColumns([...columns, { name: "", type: "text", required: false, primaryKey: false }]);
  };

  const updateColumn = (index: number, field: keyof Column, value: any) => {
    const updatedColumns = [...columns];
    updatedColumns[index] = { ...updatedColumns[index], [field]: value };
    setColumns(updatedColumns);
  };

  const removeColumn = (index: number) => {
    setColumns(columns.filter((_, i) => i !== index));
  };

  const addRelationship = () => {
    const newRelationship: Relationship = {
      id: Date.now().toString(),
      sourceColumn: "",
      targetTable: "",
      targetColumn: "",
      type: "one-to-many"
    };
    setRelationships([...relationships, newRelationship]);
  };

  const updateRelationship = (id: string, field: keyof Relationship, value: string) => {
    setRelationships(relationships.map(rel => 
      rel.id === id ? { ...rel, [field]: value } : rel
    ));
  };

  const removeRelationship = (id: string) => {
    setRelationships(relationships.filter(rel => rel.id !== id));
  };

  const handleSubmit = () => {
    if (!tableName.trim()) {
      toast({
        title: "Error de validación",
        description: "El nombre de la tabla es requerido.",
        variant: "destructive",
      });
      return;
    }

    if (columns.length === 0) {
      toast({
        title: "Error de validación",
        description: "Debes agregar al menos una columna.",
        variant: "destructive",
      });
      return;
    }

    const tableData: InsertTableConfiguration = {
      name: tableName,
      description: description || null,
      columns: columns,
      relationships: relationships,
      businessRules: [],
      status,
    };

    if (editingTable) {
      updateTableMutation.mutate({ id: editingTable.id, data: tableData });
    } else {
      createTableMutation.mutate(tableData);
    }
  };

  const handleEdit = (table: TableConfiguration) => {
    setEditingTable(table);
    setTableName(table.name);
    setDescription(table.description || "");
    setColumns(Array.isArray(table.columns) ? table.columns as Column[] : []);
    setRelationships(Array.isArray(table.relationships) ? table.relationships as Relationship[] : []);
    setStatus(table.status);
    setIsDialogOpen(true);
  };

  return (
    <>
      <Header 
        title="Configurar Tablas" 
        subtitle="Define la estructura y relaciones de tus tablas de datos"
        actionLabel="Nueva Tabla"
        onAction={() => {
          resetForm();
          setIsDialogOpen(true);
        }}
      />
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            [...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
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
                  </CardContent>
                </Card>
              </div>
            ))
          ) : tableConfigurations?.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Table className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 mb-2">No hay configuraciones de tabla</p>
              <p className="text-sm text-gray-400">Crea tu primera configuración de tabla</p>
              <Button 
                className="mt-4 bg-primary-600 text-white hover:bg-primary-700"
                onClick={() => {
                  resetForm();
                  setIsDialogOpen(true);
                }}
              >
                <Plus className="mr-2" size={16} />
                Nueva Tabla
              </Button>
            </div>
          ) : (
            tableConfigurations?.map((table) => (
              <div key={table.id} className="relative group">
                <TableConfigCard table={table} onEdit={handleEdit} />
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-error-600 hover:text-error-900"
                    onClick={() => deleteTableMutation.mutate(table.id)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Table Configuration Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingTable ? "Editar Configuración de Tabla" : "Nueva Configuración de Tabla"}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="tableName">Nombre de la Tabla</Label>
                  <Input
                    id="tableName"
                    value={tableName}
                    onChange={(e) => setTableName(e.target.value)}
                    placeholder="Ej: Ventas, Productos, Clientes"
                  />
                </div>
                <div>
                  <Label htmlFor="status">Estado</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="configuring">Configurando</SelectItem>
                      <SelectItem value="active">Activa</SelectItem>
                      <SelectItem value="inactive">Inactiva</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descripción opcional de la tabla"
                />
              </div>

              {/* Columns Configuration */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Columnas</h3>
                  <Button onClick={addColumn} size="sm">
                    <Plus className="mr-2" size={16} />
                    Agregar Columna
                  </Button>
                </div>

                <div className="space-y-3">
                  {columns.map((column, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                      <Input
                        placeholder="Nombre de columna"
                        value={column.name}
                        onChange={(e) => updateColumn(index, "name", e.target.value)}
                        className="flex-1"
                      />
                      <Select value={column.type} onValueChange={(value) => updateColumn(index, "type", value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="text">Texto</SelectItem>
                          <SelectItem value="number">Número</SelectItem>
                          <SelectItem value="date">Fecha</SelectItem>
                          <SelectItem value="boolean">Booleano</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={column.required}
                          onChange={(e) => updateColumn(index, "required", e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">Requerido</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={column.primaryKey}
                          onChange={(e) => updateColumn(index, "primaryKey", e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">Clave</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeColumn(index)}
                        className="text-error-600 hover:text-error-900"
                      >
                        <X size={16} />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Relationships Configuration */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Relaciones</h3>
                  <Button onClick={addRelationship} size="sm">
                    <Link className="mr-2" size={16} />
                    Agregar Relación
                  </Button>
                </div>

                <div className="space-y-3">
                  {relationships.map((relationship) => (
                    <div key={relationship.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                      <Select value={relationship.sourceColumn} onValueChange={(value) => updateRelationship(relationship.id, "sourceColumn", value)}>
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Columna origen" />
                        </SelectTrigger>
                        <SelectContent>
                          {columns.map((col) => (
                            <SelectItem key={col.name} value={col.name}>{col.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span className="text-gray-500">→</span>
                      <Input
                        placeholder="Tabla destino"
                        value={relationship.targetTable}
                        onChange={(e) => updateRelationship(relationship.id, "targetTable", e.target.value)}
                        className="flex-1"
                      />
                      <Input
                        placeholder="Columna destino"
                        value={relationship.targetColumn}
                        onChange={(e) => updateRelationship(relationship.id, "targetColumn", e.target.value)}
                        className="flex-1"
                      />
                      <Select value={relationship.type} onValueChange={(value) => updateRelationship(relationship.id, "type", value)}>
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="one-to-one">Uno a uno</SelectItem>
                          <SelectItem value="one-to-many">Uno a muchos</SelectItem>
                          <SelectItem value="many-to-many">Muchos a muchos</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeRelationship(relationship.id)}
                        className="text-error-600 hover:text-error-900"
                      >
                        <X size={16} />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button 
                  onClick={handleSubmit}
                  disabled={createTableMutation.isPending || updateTableMutation.isPending}
                  className="bg-primary-600 text-white hover:bg-primary-700"
                >
                  {createTableMutation.isPending || updateTableMutation.isPending ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
