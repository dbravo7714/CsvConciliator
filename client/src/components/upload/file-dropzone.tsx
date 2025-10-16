import { useCallback, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, CloudUpload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function FileDropzone() {
  const [isDragOver, setIsDragOver] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      
      const response = await apiRequest("POST", "/api/files/upload", formData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Archivo cargado",
        description: "El archivo se ha cargado exitosamente y está siendo procesado.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error al cargar archivo",
        description: error.message || "Ha ocurrido un error al cargar el archivo.",
        variant: "destructive",
      });
    },
  });

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const csvFiles = files.filter(file => file.type === "text/csv" || file.name.endsWith(".csv"));
    
    if (csvFiles.length === 0) {
      toast({
        title: "Tipo de archivo no válido",
        description: "Solo se permiten archivos CSV.",
        variant: "destructive",
      });
      return;
    }

    csvFiles.forEach(file => {
      uploadMutation.mutate(file);
    });
  }, [uploadMutation, toast]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      uploadMutation.mutate(file);
    });
    // Reset input
    e.target.value = "";
  }, [uploadMutation]);

  const openFileDialog = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".csv";
    input.multiple = true;
    input.onchange = handleFileSelect;
    input.click();
  };

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
        isDragOver
          ? "border-primary-400 bg-primary-50"
          : "border-gray-300 hover:border-primary-400"
      }`}
      onDrop={handleDrop}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onClick={openFileDialog}
    >
      <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <CloudUpload className="text-2xl text-gray-400" size={32} />
      </div>
      <h4 className="text-lg font-medium text-gray-900 mb-2">
        {isDragOver ? "Suelta los archivos aquí" : "Arrastra archivos CSV aquí"}
      </h4>
      <p className="text-gray-600 mb-4">o haz clic para seleccionar archivos</p>
      <Button 
        className="bg-primary-600 text-white hover:bg-primary-700"
        disabled={uploadMutation.isPending}
        onClick={(e) => {
          e.stopPropagation();
          openFileDialog();
        }}
      >
        {uploadMutation.isPending ? (
          "Cargando..."
        ) : (
          <>
            <Upload className="mr-2" size={16} />
            Seleccionar Archivos
          </>
        )}
      </Button>
    </div>
  );
}
