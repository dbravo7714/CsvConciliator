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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Tag } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContentIdSchema, type ContentId, type InsertContentId, type ShortCode } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function ContentIdsPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingContentId, setEditingContentId] = useState<ContentId | null>(null);
  const { toast } = useToast();

  const { data: contentIds = [], isLoading } = useQuery({
    queryKey: ['/api/contentids'],
  });

  const { data: shortCodes = [] } = useQuery({
    queryKey: ['/api/shortcodes'],
  });

  const createForm = useForm<InsertContentId>({
    resolver: zodResolver(insertContentIdSchema),
    defaultValues: {
      contenido: "",
      descripcion: "",
      shortCodeId: "",
      activo: true,
    },
  });

  const editForm = useForm<Partial<ContentId>>({
    resolver: zodResolver(insertContentIdSchema.partial()),
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertContentId) => {
      const response = await fetch('/api/contentids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create content id');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/contentids'] });
      setIsCreateDialogOpen(false);
      createForm.reset();
      toast({
        title: "Éxito",
        description: "Content ID creado exitosamente",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Error al crear el Content ID",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ContentId> }) => {
      const response = await fetch(`/api/contentids/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update content id');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/contentids'] });
      setEditingContentId(null);
      editForm.reset();
      toast({
        title: "Éxito",
        description: "Content ID actualizado exitosamente",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Error al actualizar el Content ID",
        variant: "destructive",
      });
    },
  });

  const onCreateSubmit = (data: InsertContentId) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (data: Partial<ContentId>) => {
    if (editingContentId) {
      updateMutation.mutate({ id: editingContentId.id, data });
    }
  };

  const handleEdit = (contentId: ContentId) => {
    setEditingContentId(contentId);
    editForm.reset({
      contenido: contentId.contenido,
      descripcion: contentId.descripcion,
      shortCodeId: contentId.shortCodeId,
      activo: contentId.activo,
    });
  };

  const getShortCodeNombre = (shortCodeId: string | null) => {
    if (!shortCodeId) return "No asignado";
    const shortCode = shortCodes.find((sc: ShortCode) => sc.id === shortCodeId);
    return shortCode?.codigo || "Short Code no encontrado";
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">Cargando Content IDs...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Content IDs</h1>
          <p className="text-gray-600 mt-2">Gestiona los identificadores de contenido del sistema VAS_NEGOCIO</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Content ID
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Crear Nuevo Content ID</DialogTitle>
              <DialogDescription>
                Ingresa los datos del nuevo identificador de contenido
              </DialogDescription>
            </DialogHeader>
            <Form {...createForm}>
              <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4">
                <FormField
                  control={createForm.control}
                  name="contenido"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contenido</FormLabel>
                      <FormControl>
                        <Input placeholder="Identificador del contenido" {...field} />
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
                        <Textarea placeholder="Descripción del contenido" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="shortCodeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Short Code</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un short code" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {shortCodes.map((shortCode: ShortCode) => (
                            <SelectItem key={shortCode.id} value={shortCode.id}>
                              {shortCode.codigo}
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
                    {createMutation.isPending ? 'Creando...' : 'Crear Content ID'}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {contentIds.map((contentId: ContentId) => (
          <Card key={contentId.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center space-x-2">
                <Tag className="h-5 w-5 text-primary-600" />
                <CardTitle className="text-lg">{contentId.contenido}</CardTitle>
              </div>
              <Badge variant={contentId.activo ? "default" : "secondary"}>
                {contentId.activo ? "Activo" : "Inactivo"}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {contentId.descripcion && (
                  <p className="text-sm text-gray-600">{contentId.descripcion}</p>
                )}
                <div>
                  <span className="text-sm font-medium text-gray-500">Short Code:</span>
                  <Badge variant="outline" className="ml-2">
                    {getShortCodeNombre(contentId.shortCodeId)}
                  </Badge>
                </div>
                <div className="text-sm text-gray-500">
                  Creado: {new Date(contentId.createdAt || '').toLocaleDateString()}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(contentId)}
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
      <Dialog open={!!editingContentId} onOpenChange={(open) => !open && setEditingContentId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Content ID</DialogTitle>
            <DialogDescription>
              Modifica los datos del identificador de contenido
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="contenido"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contenido</FormLabel>
                    <FormControl>
                      <Input placeholder="Identificador del contenido" {...field} />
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
                      <Textarea placeholder="Descripción del contenido" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="shortCodeId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Short Code</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un short code" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {shortCodes.map((shortCode: ShortCode) => (
                          <SelectItem key={shortCode.id} value={shortCode.id}>
                            {shortCode.codigo}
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
                  {updateMutation.isPending ? 'Actualizando...' : 'Actualizar Content ID'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {contentIds.length === 0 && (
        <Card className="p-12 text-center">
          <Tag className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay Content IDs</h3>
          <p className="text-gray-600 mb-4">Comienza creando tu primer identificador de contenido</p>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Crear Primer Content ID
          </Button>
        </Card>
      )}
    </div>
  );
}