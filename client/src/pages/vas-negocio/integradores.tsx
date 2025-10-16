import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Edit, X, Building } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { insertIntegradorSchema, type Integrador, type InsertIntegrador, integradores } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";

export default function IntegradoresPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingIntegrador, setEditingIntegrador] = useState<Integrador | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: integradores = [], isLoading } = useQuery({
    queryKey: ['/api/integradores'],
  });

  const createForm = useForm<InsertIntegrador>({
    resolver: zodResolver(insertIntegradorSchema),
    defaultValues: {
      nombreComercial: "",
      esmeComercial: "",
      esmeBancario: "",
      isAdmin: false,
      esmesMultiples: [],
      activo: true,
    },
  });

  const editForm = useForm<Partial<Integrador>>({
    resolver: zodResolver(insertIntegradorSchema),
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertIntegrador) => {
      return apiRequest('POST', '/api/integradores', {
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/integradores'] });
      setIsCreateDialogOpen(false);
      createForm.reset();
      toast({
        title: "Éxito",
        description: "Integrador creado exitosamente",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al crear el integrador",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Integrador> }) => {
      return apiRequest('PUT', `/api/integradores/${id}`, {
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/integradores'] });
      setEditingIntegrador(null);
      editForm.reset();
      toast({
        title: "Éxito",
        description: "Integrador actualizado exitosamente",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al actualizar el integrador",
        variant: "destructive",
      });
    },
  });

  const handleCreate = (data: InsertIntegrador) => {
    console.log("Datos enviados:", data);
    createMutation.mutate(data);
  };

  const handleUpdate = (data: Partial<Integrador>) => {
    if (!editingIntegrador) return;
    updateMutation.mutate({ id: editingIntegrador.id, data });
  };

  const handleEditIntegrador = (integrador: Integrador) => {
    setEditingIntegrador(integrador);
    editForm.reset({
      nombreComercial: integrador.nombreComercial,
      esmeComercial: integrador.esmeComercial || "",
      esmeBancario: integrador.esmeBancario || "",
      isAdmin: integrador.isAdmin,
      esmesMultiples: integrador.esmesMultiples || [],
      activo: integrador.activo,
    });
  };

  // Para manejar múltiples ESMEs en integradores admin
  const [newEsme, setNewEsme] = useState("");

  const addEsmeToList = (formSetValue: any, currentList: string[]) => {
    if (newEsme.trim() && !currentList.includes(newEsme.trim())) {
      const updatedList = [...currentList, newEsme.trim()];
      formSetValue("esmesMultiples", updatedList);
      setNewEsme("");
    }
  };

  const removeEsmeFromList = (formSetValue: any, currentList: string[], esmeToRemove: string) => {
    const updatedList = currentList.filter(esme => esme !== esmeToRemove);
    formSetValue("esmesMultiples", updatedList);
  };

  const renderEsmeInfo = (integrador: Integrador) => {
    if (integrador.isAdmin && integrador.esmesMultiples) {
      return (
        <div className="flex flex-wrap gap-1">
          {integrador.esmesMultiples.map((esme, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {esme}
            </Badge>
          ))}
        </div>
      );
    } else {
      return (
        <div className="flex flex-col gap-1">
          {integrador.esmeComercial && (
            <Badge variant="outline" className="text-xs w-fit">
              Comercial: {integrador.esmeComercial}
            </Badge>
          )}
          {integrador.esmeBancario && (
            <Badge variant="outline" className="text-xs w-fit">
              Bancario: {integrador.esmeBancario}
            </Badge>
          )}
        </div>
      );
    }
  };

  if (isLoading) {
    return <div className="p-6">Cargando integradores...</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Integradores</h1>
          <p className="text-muted-foreground">
            Gestión de integradores con nombres ESME únicos
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Crear Integrador
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Crear Nuevo Integrador</DialogTitle>
              <DialogDescription>
                Agrega un nuevo integrador con su nombre comercial y nombres ESME únicos
              </DialogDescription>
            </DialogHeader>
            <Form {...createForm}>
              <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
                <FormField
                  control={createForm.control}
                  name="nombreComercial"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre Comercial</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Empresa ABC" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="isAdmin"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">¿Es Integrador Admin?</FormLabel>
                        <div className="text-sm text-muted-foreground">
                          Los integradores admin pueden tener múltiples nombres ESME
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

                {!createForm.watch("isAdmin") ? (
                  <>
                    <FormField
                      control={createForm.control}
                      name="esmeComercial"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre ESME Comercial</FormLabel>
                          <FormControl>
                            <Input placeholder="Ej: Comercial dan" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={createForm.control}
                      name="esmeBancario"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre ESME Bancario</FormLabel>
                          <FormControl>
                            <Input placeholder="Ej: bancario dbank" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                ) : (
                  <FormField
                    control={createForm.control}
                    name="esmesMultiples"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombres ESME Múltiples</FormLabel>
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <Input
                              placeholder="Agregar nombre ESME"
                              value={newEsme}
                              onChange={(e) => setNewEsme(e.target.value)}
                              onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addEsmeToList(createForm.setValue, field.value || []);
                                }
                              }}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => addEsmeToList(createForm.setValue, field.value || [])}
                            >
                              Agregar
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {(field.value || []).map((esme, index) => (
                              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                                {esme}
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-auto p-0 hover:bg-transparent"
                                  onClick={() => removeEsmeFromList(createForm.setValue, field.value || [], esme)}
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={createForm.control}
                  name="activo"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Activo</FormLabel>
                        <div className="text-sm text-muted-foreground">
                          Define si el integrador está activo en el sistema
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
                    {createMutation.isPending ? "Creando..." : "Crear Integrador"}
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
            <Building className="h-5 w-5" />
            Lista de Integradores
          </CardTitle>
          <CardDescription>
            {integradores.length} integrador{integradores.length !== 1 ? 'es' : ''} registrado{integradores.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre Comercial</TableHead>
                <TableHead>Nombres ESME</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {integradores.map((integrador: Integrador) => (
                <TableRow key={integrador.id}>
                  <TableCell className="font-medium">
                    {integrador.nombreComercial}
                  </TableCell>
                  <TableCell>
                    {renderEsmeInfo(integrador)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={integrador.isAdmin ? "default" : "secondary"}>
                      {integrador.isAdmin ? "Admin" : "Regular"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={integrador.activo ? "default" : "secondary"}>
                      {integrador.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditIntegrador(integrador)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {integradores.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No hay integradores registrados
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog de edición */}
      <Dialog open={editingIntegrador !== null} onOpenChange={() => setEditingIntegrador(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Integrador</DialogTitle>
            <DialogDescription>
              Modifica la información del integrador
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleUpdate)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="nombreComercial"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre Comercial</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Empresa ABC" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="isAdmin"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">¿Es Integrador Admin?</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        Los integradores admin pueden tener múltiples nombres ESME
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

              {!editForm.watch("isAdmin") ? (
                <>
                  <FormField
                    control={editForm.control}
                    name="esmeComercial"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre ESME Comercial</FormLabel>
                        <FormControl>
                          <Input placeholder="Ej: Comercial dan" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={editForm.control}
                    name="esmeBancario"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre ESME Bancario</FormLabel>
                        <FormControl>
                          <Input placeholder="Ej: bancario dbank" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              ) : (
                <FormField
                  control={editForm.control}
                  name="esmesMultiples"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombres ESME Múltiples</FormLabel>
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Agregar nombre ESME"
                            value={newEsme}
                            onChange={(e) => setNewEsme(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addEsmeToList(editForm.setValue, field.value || []);
                              }
                            }}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => addEsmeToList(editForm.setValue, field.value || [])}
                          >
                            Agregar
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(field.value || []).map((esme, index) => (
                            <Badge key={index} variant="secondary" className="flex items-center gap-1">
                              {esme}
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-auto p-0 hover:bg-transparent"
                                onClick={() => removeEsmeFromList(editForm.setValue, field.value || [], esme)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={editForm.control}
                name="activo"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Activo</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        Define si el integrador está activo en el sistema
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
                  {updateMutation.isPending ? "Actualizando..." : "Actualizar Integrador"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}