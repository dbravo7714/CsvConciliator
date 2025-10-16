import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Edit, Network } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { insertSubservicioSchema, type Subservicio, type InsertSubservicio, type Servicio } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";

export default function SubserviciosPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingSubservicio, setEditingSubservicio] = useState<Subservicio | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: subservicios = [], isLoading } = useQuery({
    queryKey: ['/api/subservicios'],
  });

  const { data: servicios = [] } = useQuery({
    queryKey: ['/api/servicios'],
  });

  const createForm = useForm<InsertSubservicio>({
    resolver: zodResolver(insertSubservicioSchema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      servicioId: "",
      tipoEsme: "comercial",
      activo: true,
    },
  });

  const editForm = useForm<Partial<Subservicio>>({
    resolver: zodResolver(insertSubservicioSchema),
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertSubservicio) => {
      return apiRequest('/api/subservicios', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subservicios'] });
      setIsCreateDialogOpen(false);
      createForm.reset();
      toast({
        title: "Éxito",
        description: "Subservicio creado exitosamente",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al crear el subservicio",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Subservicio> }) => {
      return apiRequest(`/api/subservicios/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subservicios'] });
      setEditingSubservicio(null);
      editForm.reset();
      toast({
        title: "Éxito",
        description: "Subservicio actualizado exitosamente",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al actualizar el subservicio",
        variant: "destructive",
      });
    },
  });

  const handleCreate = (data: InsertSubservicio) => {
    createMutation.mutate(data);
  };

  const handleUpdate = (data: Partial<Subservicio>) => {
    if (!editingSubservicio) return;
    updateMutation.mutate({ id: editingSubservicio.id, data });
  };

  const handleEditSubservicio = (subservicio: Subservicio) => {
    setEditingSubservicio(subservicio);
    editForm.reset({
      nombre: subservicio.nombre,
      descripcion: subservicio.descripcion || "",
      servicioId: subservicio.servicioId || "",
      tipoEsme: subservicio.tipoEsme,
      activo: subservicio.activo,
    });
  };

  const getServicioNombre = (servicioId: string | null) => {
    if (!servicioId) return "Sin servicio";
    const servicio = servicios.find((s: Servicio) => s.id === servicioId);
    return servicio?.nombre || "Servicio no encontrado";
  };

  if (isLoading) {
    return <div className="p-6">Cargando subservicios...</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Subservicios</h1>
          <p className="text-muted-foreground">
            Gestión de subservicios con tipo de ESME
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Crear Subservicio
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Crear Nuevo Subservicio</DialogTitle>
              <DialogDescription>
                Agrega un nuevo subservicio con su tipo de ESME
              </DialogDescription>
            </DialogHeader>
            <Form {...createForm}>
              <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
                <FormField
                  control={createForm.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: SMS Premium" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="descripcion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descripción</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Descripción del subservicio" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="servicioId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Servicio Padre</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un servicio" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {servicios.map((servicio: Servicio) => (
                            <SelectItem key={servicio.id} value={servicio.id}>
                              {servicio.nombre}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="tipoEsme"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de ESME</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona el tipo de ESME" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="comercial">Comercial</SelectItem>
                          <SelectItem value="bancario">Bancario</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="activo"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Activo</FormLabel>
                        <div className="text-sm text-muted-foreground">
                          Define si el subservicio está activo en el sistema
                        </div>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Creando..." : "Crear Subservicio"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="h-5 w-5" />
            Lista de Subservicios
          </CardTitle>
          <CardDescription>
            {subservicios.length} subservicio{subservicios.length !== 1 ? 's' : ''} registrado{subservicios.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Servicio Padre</TableHead>
                <TableHead>Tipo ESME</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subservicios.map((subservicio: Subservicio) => (
                <TableRow key={subservicio.id}>
                  <TableCell className="font-medium">
                    {subservicio.nombre}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {subservicio.descripcion || "Sin descripción"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {getServicioNombre(subservicio.servicioId)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={subservicio.tipoEsme === "comercial" ? "default" : "secondary"}>
                      {subservicio.tipoEsme === "comercial" ? "Comercial" : "Bancario"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={subservicio.activo ? "default" : "secondary"}>
                      {subservicio.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditSubservicio(subservicio)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {subservicios.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No hay subservicios registrados
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog de edición */}
      <Dialog open={editingSubservicio !== null} onOpenChange={() => setEditingSubservicio(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Subservicio</DialogTitle>
            <DialogDescription>
              Modifica la información del subservicio
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleUpdate)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: SMS Premium" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="descripcion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Descripción del subservicio" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="servicioId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Servicio Padre</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un servicio" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {servicios.map((servicio: Servicio) => (
                          <SelectItem key={servicio.id} value={servicio.id}>
                            {servicio.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="tipoEsme"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de ESME</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona el tipo de ESME" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="comercial">Comercial</SelectItem>
                        <SelectItem value="bancario">Bancario</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="activo"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Activo</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        Define si el subservicio está activo en el sistema
                      </div>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Actualizando..." : "Actualizar Subservicio"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}