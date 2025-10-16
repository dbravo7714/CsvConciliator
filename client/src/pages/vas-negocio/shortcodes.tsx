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
import { Plus, Edit, Hash } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { insertShortCodeSchema, type ShortCode, type InsertShortCode, type Integrador, type Servicio, type Subservicio } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";

export default function ShortCodesPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingShortCode, setEditingShortCode] = useState<ShortCode | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: shortCodes = [], isLoading } = useQuery({
    queryKey: ['/api/shortcodes'],
  });

  const { data: integradores = [] } = useQuery({
    queryKey: ['/api/integradores'],
  });

  const { data: servicios = [] } = useQuery({
    queryKey: ['/api/servicios'],
  });

  const { data: subservicios = [] } = useQuery({
    queryKey: ['/api/subservicios'],
  });

  const createForm = useForm<InsertShortCode>({
    resolver: zodResolver(insertShortCodeSchema),
    defaultValues: {
      codigo: "",
      descripcion: "",
      integradorId: "",
      servicioId: "",
      subservicioId: "",
      nombreEsme: "",
      activo: true,
    },
  });

  const editForm = useForm<Partial<ShortCode>>({
    resolver: zodResolver(insertShortCodeSchema),
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertShortCode) => {
      return apiRequest('/api/shortcodes', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shortcodes'] });
      setIsCreateDialogOpen(false);
      createForm.reset();
      toast({
        title: "Éxito",
        description: "Código corto creado exitosamente",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al crear el código corto",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ShortCode> }) => {
      return apiRequest(`/api/shortcodes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shortcodes'] });
      setEditingShortCode(null);
      editForm.reset();
      toast({
        title: "Éxito",
        description: "Código corto actualizado exitosamente",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al actualizar el código corto",
        variant: "destructive",
      });
    },
  });

  const handleCreate = (data: InsertShortCode) => {
    createMutation.mutate(data);
  };

  const handleUpdate = (data: Partial<ShortCode>) => {
    if (!editingShortCode) return;
    updateMutation.mutate({ id: editingShortCode.id, data });
  };

  const handleEditShortCode = (shortCode: ShortCode) => {
    setEditingShortCode(shortCode);
    editForm.reset({
      codigo: shortCode.codigo,
      descripcion: shortCode.descripcion || "",
      integradorId: shortCode.integradorId || "",
      servicioId: shortCode.servicioId || "",
      subservicioId: shortCode.subservicioId || "",
      nombreEsme: shortCode.nombreEsme,
      activo: shortCode.activo,
    });
  };

  // Obtener nombres para mostrar en la tabla
  const getIntegradorNombre = (integradorId: string | null) => {
    if (!integradorId) return "Sin integrador";
    const integrador = integradores.find((i: Integrador) => i.id === integradorId);
    return integrador?.nombreComercial || "Integrador no encontrado";
  };

  const getServicioNombre = (servicioId: string | null) => {
    if (!servicioId) return "Sin servicio";
    const servicio = servicios.find((s: Servicio) => s.id === servicioId);
    return servicio?.nombre || "Servicio no encontrado";
  };

  const getSubservicioNombre = (subservicioId: string | null) => {
    if (!subservicioId) return "Sin subservicio";
    const subservicio = subservicios.find((s: Subservicio) => s.id === subservicioId);
    return subservicio?.nombre || "Subservicio no encontrado";
  };

  // Auto-completar nombre ESME cuando se selecciona un integrador
  const handleIntegradorChange = (integradorId: string, form: any) => {
    const integrador = integradores.find((i: Integrador) => i.id === integradorId);
    if (integrador) {
      // Si es admin y tiene múltiples ESMEs, dejar que el usuario elija
      if (integrador.isAdmin && integrador.esmesMultiples && integrador.esmesMultiples.length > 0) {
        form.setValue("nombreEsme", integrador.esmesMultiples[0]); // Por defecto el primero
      } else {
        // Para integradores regulares, usar el ESME disponible
        const esmeDisponible = integrador.esmeComercial || integrador.esmeBancario || "";
        form.setValue("nombreEsme", esmeDisponible);
      }
    }
    form.setValue("integradorId", integradorId);
  };

  // Obtener opciones de ESME según el integrador seleccionado
  const getEsmeOptions = (integradorId: string) => {
    const integrador = integradores.find((i: Integrador) => i.id === integradorId);
    if (!integrador) return [];
    
    const options = [];
    if (integrador.isAdmin && integrador.esmesMultiples) {
      integrador.esmesMultiples.forEach(esme => {
        options.push({ value: esme, label: esme });
      });
    } else {
      if (integrador.esmeComercial) {
        options.push({ value: integrador.esmeComercial, label: integrador.esmeComercial });
      }
      if (integrador.esmeBancario) {
        options.push({ value: integrador.esmeBancario, label: integrador.esmeBancario });
      }
    }
    return options;
  };

  if (isLoading) {
    return <div className="p-6">Cargando códigos cortos...</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Códigos Cortos</h1>
          <p className="text-muted-foreground">
            Gestión de códigos cortos con servicios, subservicios y nombres ESME
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Crear Código Corto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Crear Nuevo Código Corto</DialogTitle>
              <DialogDescription>
                Agrega un nuevo código corto asociado a integrador, servicio y subservicio
              </DialogDescription>
            </DialogHeader>
            <Form {...createForm}>
              <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
                <FormField
                  control={createForm.control}
                  name="codigo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Código Corto</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: 123456" {...field} />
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
                          placeholder="Descripción del código corto" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="integradorId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Integrador</FormLabel>
                      <Select 
                        onValueChange={(value) => handleIntegradorChange(value, createForm)} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un integrador" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {integradores.map((integrador: Integrador) => (
                            <SelectItem key={integrador.id} value={integrador.id}>
                              {integrador.nombreComercial}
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
                  name="servicioId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Servicio</FormLabel>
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
                  name="subservicioId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subservicio</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un subservicio" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {subservicios.map((subservicio: Subservicio) => (
                            <SelectItem key={subservicio.id} value={subservicio.id}>
                              {subservicio.nombre}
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
                  name="nombreEsme"
                  render={({ field }) => {
                    const integradorId = createForm.watch("integradorId");
                    const esmeOptions = getEsmeOptions(integradorId);
                    return (
                      <FormItem>
                        <FormLabel>Nombre ESME</FormLabel>
                        {esmeOptions.length > 1 ? (
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecciona un nombre ESME" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {esmeOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <FormControl>
                            <Input 
                              placeholder="Nombre ESME del integrador" 
                              {...field} 
                              readOnly={esmeOptions.length === 1}
                            />
                          </FormControl>
                        )}
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={createForm.control}
                  name="activo"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Activo</FormLabel>
                        <div className="text-sm text-muted-foreground">
                          Define si el código corto está activo en el sistema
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
                    {createMutation.isPending ? "Creando..." : "Crear Código Corto"}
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
            <Hash className="h-5 w-5" />
            Lista de Códigos Cortos
          </CardTitle>
          <CardDescription>
            {shortCodes.length} código{shortCodes.length !== 1 ? 's' : ''} corto{shortCodes.length !== 1 ? 's' : ''} registrado{shortCodes.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Integrador</TableHead>
                <TableHead>Servicio</TableHead>
                <TableHead>Subservicio</TableHead>
                <TableHead>ESME</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shortCodes.map((shortCode: ShortCode) => (
                <TableRow key={shortCode.id}>
                  <TableCell className="font-medium font-mono">
                    {shortCode.codigo}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {shortCode.descripcion || "Sin descripción"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {getIntegradorNombre(shortCode.integradorId)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {getServicioNombre(shortCode.servicioId)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {getSubservicioNombre(shortCode.subservicioId)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {shortCode.nombreEsme}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={shortCode.activo ? "default" : "secondary"}>
                      {shortCode.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditShortCode(shortCode)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {shortCodes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No hay códigos cortos registrados
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog de edición */}
      <Dialog open={editingShortCode !== null} onOpenChange={() => setEditingShortCode(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Código Corto</DialogTitle>
            <DialogDescription>
              Modifica la información del código corto
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleUpdate)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="codigo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código Corto</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: 123456" {...field} />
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
                        placeholder="Descripción del código corto" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="integradorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Integrador</FormLabel>
                    <Select 
                      onValueChange={(value) => handleIntegradorChange(value, editForm)} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un integrador" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {integradores.map((integrador: Integrador) => (
                          <SelectItem key={integrador.id} value={integrador.id}>
                            {integrador.nombreComercial}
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
                name="servicioId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Servicio</FormLabel>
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
                name="subservicioId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subservicio</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un subservicio" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {subservicios.map((subservicio: Subservicio) => (
                          <SelectItem key={subservicio.id} value={subservicio.id}>
                            {subservicio.nombre}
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
                name="nombreEsme"
                render={({ field }) => {
                  const integradorId = editForm.watch("integradorId");
                  const esmeOptions = getEsmeOptions(integradorId);
                  return (
                    <FormItem>
                      <FormLabel>Nombre ESME</FormLabel>
                      {esmeOptions.length > 1 ? (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona un nombre ESME" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {esmeOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <FormControl>
                          <Input 
                            placeholder="Nombre ESME del integrador" 
                            {...field} 
                            readOnly={esmeOptions.length === 1}
                          />
                        </FormControl>
                      )}
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />

              <FormField
                control={editForm.control}
                name="activo"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Activo</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        Define si el código corto está activo en el sistema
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
                  {updateMutation.isPending ? "Actualizando..." : "Actualizar Código Corto"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}