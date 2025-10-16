import Header from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, Calendar, BarChart3, TrendingUp, AlertCircle } from "lucide-react";

export default function Reports() {
  const reports = [
    {
      id: 1,
      name: "Reporte de Conciliaciones Mensuales",
      description: "Resumen detallado de todas las conciliaciones del mes actual",
      type: "Mensual",
      lastGenerated: "2024-01-15 09:30",
      status: "Disponible",
      icon: BarChart3,
    },
    {
      id: 2,
      name: "Análisis de Errores",
      description: "Detalle de errores encontrados y patrones identificados",
      type: "Análisis",
      lastGenerated: "2024-01-14 16:45",
      status: "Disponible",
      icon: AlertCircle,
    },
    {
      id: 3,
      name: "Tendencias de Procesamiento",
      description: "Análisis de tendencias en tiempos de procesamiento y volumenes",
      type: "Tendencias",
      lastGenerated: "2024-01-12 14:20",
      status: "Disponible",
      icon: TrendingUp,
    },
    {
      id: 4,
      name: "Reporte Semanal de Actividad",
      description: "Resumen de actividades de la semana pasada",
      type: "Semanal",
      lastGenerated: null,
      status: "Pendiente",
      icon: Calendar,
    },
  ];

  const quickStats = [
    {
      title: "Reportes Generados",
      value: "24",
      change: "+3 esta semana",
      color: "text-primary-600",
    },
    {
      title: "Descargas Totales",
      value: "156",
      change: "+12 esta semana",
      color: "text-success-600",
    },
    {
      title: "Reportes Automáticos",
      value: "8",
      change: "Configurados",
      color: "text-warning-600",
    },
    {
      title: "Último Reporte",
      value: "Ayer",
      change: "15:30 hrs",
      color: "text-gray-600",
    },
  ];

  return (
    <>
      <Header 
        title="Reportes" 
        subtitle="Genera y descarga reportes detallados de conciliación"
        actionLabel="Nuevo Reporte"
        onAction={() => {/* TODO: Open report generation modal */}}
      />
      
      <div className="p-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {quickStats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className={`text-3xl font-bold mt-2 ${stat.color}`}>{stat.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{stat.change}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Available Reports */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Reportes Disponibles</h3>
              <Button className="bg-primary-600 text-white hover:bg-primary-700">
                <FileText className="mr-2" size={16} />
                Configurar Reportes
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reports.map((report) => {
                const Icon = report.icon;
                return (
                  <div key={report.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-sm transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                          <Icon className="text-primary-600" size={24} />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{report.name}</h4>
                          <p className="text-sm text-gray-500 mt-1">{report.type}</p>
                        </div>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        report.status === "Disponible" 
                          ? "bg-success-100 text-success-800"
                          : "bg-warning-100 text-warning-800"
                      }`}>
                        {report.status}
                      </span>
                    </div>

                    <p className="text-gray-600 text-sm mb-4">{report.description}</p>

                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        {report.lastGenerated ? (
                          <>Último: {report.lastGenerated}</>
                        ) : (
                          "No generado aún"
                        )}
                      </div>
                      <div className="flex space-x-2">
                        {report.status === "Disponible" ? (
                          <>
                            <Button variant="outline" size="sm">
                              Ver
                            </Button>
                            <Button size="sm" className="bg-primary-600 text-white hover:bg-primary-700">
                              <Download className="mr-1" size={14} />
                              Descargar
                            </Button>
                          </>
                        ) : (
                          <Button size="sm" className="bg-primary-600 text-white hover:bg-primary-700">
                            Generar
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Report Generation History */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Historial de Generación</h3>
            
            <div className="space-y-4">
              {[
                {
                  name: "Reporte de Conciliaciones Mensuales",
                  generatedAt: "2024-01-15 09:30",
                  size: "2.4 MB",
                  downloads: 8,
                },
                {
                  name: "Análisis de Errores",
                  generatedAt: "2024-01-14 16:45",
                  size: "1.2 MB",
                  downloads: 5,
                },
                {
                  name: "Tendencias de Procesamiento",
                  generatedAt: "2024-01-12 14:20",
                  size: "3.1 MB",
                  downloads: 12,
                },
                {
                  name: "Reporte de Conciliaciones Mensuales",
                  generatedAt: "2024-01-01 08:00",
                  size: "2.8 MB",
                  downloads: 15,
                },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center space-x-3">
                    <FileText className="text-gray-400" size={20} />
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        Generado: {item.generatedAt} • {item.size} • {item.downloads} descargas
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-primary-600 hover:text-primary-700">
                    <Download size={16} />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
