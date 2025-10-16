import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, MessageSquare } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTipoSmsSchema, type TipoSms, type InsertTipoSms } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function TiposSmsPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTipoSms, setEditingTipoSms] = useState<TipoSms | null>(null);
  const { toast } = useToast();

  const { data: tiposSms = [], isLoading } = useQuery({
    queryKey: ['/api/tipos-sms'],
  });

  const createForm = useForm<InsertTipoSms>({
    resolver: zodResolver(insertTipoSmsSchema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      activo: true,
    },
  });

  const editForm = useForm<Partial<TipoSms>>({
    resolver: zodResolver(insertTipoSmsSchema.partial()),
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertTipoSms) => {
      const response = await fetch('/api/tipos-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create tipo sms');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tipos-sms'] });
      setIsCreateDialogOpen(false);
      createForm.reset();
      toast({
        title: "Éxito",
        description: "Tipo de SMS creado exitosamente",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Error al crear el Tipo de SMS",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<TipoSms> }) => {
      const response = await fetch(`/api/tipos-sms/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update tipo sms');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tipos-sms'] });
      setEditingTipoSms(null);
      editForm.reset();
      toast({
        title: "Éxito",
        description: "Tipo de SMS actualizado exitosamente",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Error al actualizar el Tipo de SMS",
        variant: "destructive",
      });
    },
  });

  const onCreateSubmit = (data: InsertTipoSms) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (data: Partial<TipoSms>) => {
    if (editingTipoSms) {
      updateMutation.mutate({ id: editingTipoSms.id, data });
    }
  };

  const handleEdit = (tipoSms: TipoSms) => {
    setEditingTipoSms(tipoSms);
    editForm.reset({
      nombre: tipoSms.nombre,
      descripcion: tipoSms.descripcion,
      activo: tipoSms.activo,
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">Cargando Tipos de SMS...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tipos de SMS</h1>
          <p className="text-gray-600 mt-2">Gestiona los tipos de mensajes SMS del sistema VAS_NEGOCIO</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Tipo de SMS
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Crear Nuevo Tipo de SMS</DialogTitle>
              <DialogDescription>
                Ingresa los datos del nuevo tipo de mensaje SMS
              </DialogDescription>
            </DialogHeader>
            <Form {...createForm}>
              <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4">
                <FormField
                  control={createForm.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Promocional, Transaccional, OTP" {...field} />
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
                        <Textarea placeholder="Descripción del tipo de SMS" {...field} />
                      </FormControl>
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
                    {createMutation.isPending ? 'Creando...' : 'Crear Tipo de SMS'}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tiposSms.map((tipoSms: TipoSms) => (
          <Card key={tipoSms.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5 text-primary-600" />
                <CardTitle className="text-lg">{tipoSms.nombre}</CardTitle>
              </div>
              <Badge variant={tipoSms.activo ? "default" : "secondary"}>
                {tipoSms.activo ? "Activo" : "Inactivo"}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {tipoSms.descripcion && (
                  <p className="text-sm text-gray-600">{tipoSms.descripcion}</p>
                )}
                <div className="text-sm text-gray-500">
                  Creado: {new Date(tipoSms.createdAt || '').toLocaleDateString()}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(tipoSms)}
                  className="w-full"
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingTipoSms} onOpenChange={(open) => !open && setEditingTipoSms(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Tipo de SMS</DialogTitle>
            <DialogDescription>
              Modifica los datos del tipo de mensaje SMS
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Promocional, Transaccional, OTP" {...field} />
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
                      <Textarea placeholder="Descripción del tipo de SMS" {...field} />
                    </FormControl>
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
                  {updateMutation.isPending ? 'Actualizando...' : 'Actualizar Tipo de SMS'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {tiposSms.length === 0 && (
        <Card className="p-12 text-center">
          <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay Tipos de SMS</h3>
          <p className="text-gray-600 mb-4">Comienza creando tu primer tipo de mensaje SMS</p>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Crear Primer Tipo de SMS
          </Button>
        </Card>
      )}
    </div>
  );
}