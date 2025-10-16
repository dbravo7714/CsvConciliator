import { useState } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Settings as SettingsIcon, 
  User, 
  Database, 
  Bell, 
  Shield, 
  Download, 
  Upload,
  Trash2,
  Save,
  RefreshCw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const [userSettings, setUserSettings] = useState({
    name: "Admin User",
    email: "admin@datarecon.com",
    language: "es",
    timezone: "America/Mexico_City",
    dateFormat: "DD/MM/YYYY",
  });

  const [systemSettings, setSystemSettings] = useState({
    maxFileSize: "10",
    processingTimeout: "300",
    retentionDays: "90",
    autoBackup: true,
    maintenanceMode: false,
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    fileProcessingAlerts: true,
    reconciliationComplete: true,
    errorAlerts: true,
    weeklyReports: false,
  });

  const [securitySettings, setSecuritySettings] = useState({
    sessionTimeout: "120",
    requirePasswordChange: false,
    twoFactorAuth: false,
    auditLogging: true,
  });

  const { toast } = useToast();

  const handleSaveSettings = (section: string) => {
    toast({
      title: "Configuración guardada",
      description: `La configuración de ${section} se ha guardado exitosamente.`,
    });
  };

  const handleExportSettings = () => {
    const allSettings = {
      user: userSettings,
      system: systemSettings,
      notifications: notificationSettings,
      security: securitySettings,
    };
    
    const dataStr = JSON.stringify(allSettings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'datarecon-settings.json';
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Configuración exportada",
      description: "Las configuraciones han sido exportadas exitosamente.",
    });
  };

  const handleImportSettings = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const settings = JSON.parse(e.target?.result as string);
            if (settings.user) setUserSettings(settings.user);
            if (settings.system) setSystemSettings(settings.system);
            if (settings.notifications) setNotificationSettings(settings.notifications);
            if (settings.security) setSecuritySettings(settings.security);
            
            toast({
              title: "Configuración importada",
              description: "Las configuraciones han sido importadas exitosamente.",
            });
          } catch (error) {
            toast({
              title: "Error al importar",
              description: "El archivo de configuración no es válido.",
              variant: "destructive",
            });
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleResetToDefaults = () => {
    setUserSettings({
      name: "Admin User",
      email: "admin@datarecon.com",
      language: "es",
      timezone: "America/Mexico_City",
      dateFormat: "DD/MM/YYYY",
    });
    setSystemSettings({
      maxFileSize: "10",
      processingTimeout: "300",
      retentionDays: "90",
      autoBackup: true,
      maintenanceMode: false,
    });
    setNotificationSettings({
      emailNotifications: true,
      fileProcessingAlerts: true,
      reconciliationComplete: true,
      errorAlerts: true,
      weeklyReports: false,
    });
    setSecuritySettings({
      sessionTimeout: "120",
      requirePasswordChange: false,
      twoFactorAuth: false,
      auditLogging: true,
    });

    toast({
      title: "Configuración restablecida",
      description: "Todas las configuraciones han sido restablecidas a sus valores por defecto.",
    });
  };

  return (
    <>
      <Header 
        title="Configuración" 
        subtitle="Gestiona las configuraciones del sistema y preferencias de usuario"
      />
      
      <div className="p-6 space-y-6">
        {/* Settings Actions */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Gestión de Configuraciones</h3>
                <p className="text-gray-600 mt-1">Exportar, importar o restablecer configuraciones</p>
              </div>
              <div className="flex items-center space-x-3">
                <Button variant="outline" onClick={handleImportSettings}>
                  <Upload className="mr-2" size={16} />
                  Importar
                </Button>
                <Button variant="outline" onClick={handleExportSettings}>
                  <Download className="mr-2" size={16} />
                  Exportar
                </Button>
                <Button variant="outline" onClick={handleResetToDefaults} className="text-error-600 hover:text-error-700">
                  <RefreshCw className="mr-2" size={16} />
                  Restablecer
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Settings */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <User className="text-primary-600" size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Configuración de Usuario</h3>
                  <p className="text-sm text-gray-600">Preferencias personales y perfil</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="userName">Nombre Completo</Label>
                    <Input
                      id="userName"
                      value={userSettings.name}
                      onChange={(e) => setUserSettings({...userSettings, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="userEmail">Correo Electrónico</Label>
                    <Input
                      id="userEmail"
                      type="email"
                      value={userSettings.email}
                      onChange={(e) => setUserSettings({...userSettings, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="language">Idioma</Label>
                    <Select value={userSettings.language} onValueChange={(value) => setUserSettings({...userSettings, language: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="es">Español</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="pt">Português</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="timezone">Zona Horaria</Label>
                    <Select value={userSettings.timezone} onValueChange={(value) => setUserSettings({...userSettings, timezone: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="America/Mexico_City">Ciudad de México</SelectItem>
                        <SelectItem value="America/New_York">Nueva York</SelectItem>
                        <SelectItem value="America/Los_Angeles">Los Ángeles</SelectItem>
                        <SelectItem value="Europe/Madrid">Madrid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="dateFormat">Formato de Fecha</Label>
                  <Select value={userSettings.dateFormat} onValueChange={(value) => setUserSettings({...userSettings, dateFormat: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <Button onClick={() => handleSaveSettings('usuario')} className="w-full bg-primary-600 text-white hover:bg-primary-700">
                  <Save className="mr-2" size={16} />
                  Guardar Configuración de Usuario
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* System Settings */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-success-100 rounded-lg flex items-center justify-center">
                  <Database className="text-success-600" size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Configuración del Sistema</h3>
                  <p className="text-sm text-gray-600">Parámetros generales del sistema</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="maxFileSize">Tamaño Máximo de Archivo (MB)</Label>
                    <Input
                      id="maxFileSize"
                      type="number"
                      min="1"
                      max="100"
                      value={systemSettings.maxFileSize}
                      onChange={(e) => setSystemSettings({...systemSettings, maxFileSize: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="processingTimeout">Timeout de Procesamiento (seg)</Label>
                    <Input
                      id="processingTimeout"
                      type="number"
                      min="60"
                      max="3600"
                      value={systemSettings.processingTimeout}
                      onChange={(e) => setSystemSettings({...systemSettings, processingTimeout: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="retentionDays">Días de Retención de Datos</Label>
                  <Input
                    id="retentionDays"
                    type="number"
                    min="30"
                    max="365"
                    value={systemSettings.retentionDays}
                    onChange={(e) => setSystemSettings({...systemSettings, retentionDays: e.target.value})}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="autoBackup">Respaldo Automático</Label>
                      <p className="text-sm text-gray-600">Realizar respaldos automáticos diarios</p>
                    </div>
                    <Switch
                      id="autoBackup"
                      checked={systemSettings.autoBackup}
                      onCheckedChange={(checked) => setSystemSettings({...systemSettings, autoBackup: checked})}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="maintenanceMode">Modo de Mantenimiento</Label>
                      <p className="text-sm text-gray-600">Activar modo de mantenimiento del sistema</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {systemSettings.maintenanceMode && (
                        <Badge className="bg-warning-100 text-warning-800">Activo</Badge>
                      )}
                      <Switch
                        id="maintenanceMode"
                        checked={systemSettings.maintenanceMode}
                        onCheckedChange={(checked) => setSystemSettings({...systemSettings, maintenanceMode: checked})}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <Button onClick={() => handleSaveSettings('sistema')} className="w-full bg-primary-600 text-white hover:bg-primary-700">
                  <Save className="mr-2" size={16} />
                  Guardar Configuración del Sistema
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-warning-100 rounded-lg flex items-center justify-center">
                  <Bell className="text-warning-600" size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Notificaciones</h3>
                  <p className="text-sm text-gray-600">Configurar alertas y notificaciones</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="emailNotifications">Notificaciones por Email</Label>
                      <p className="text-sm text-gray-600">Recibir notificaciones generales por correo</p>
                    </div>
                    <Switch
                      id="emailNotifications"
                      checked={notificationSettings.emailNotifications}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, emailNotifications: checked})}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="fileProcessingAlerts">Alertas de Procesamiento</Label>
                      <p className="text-sm text-gray-600">Notificar cuando se completa el procesamiento de archivos</p>
                    </div>
                    <Switch
                      id="fileProcessingAlerts"
                      checked={notificationSettings.fileProcessingAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, fileProcessingAlerts: checked})}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="reconciliationComplete">Conciliaciones Completadas</Label>
                      <p className="text-sm text-gray-600">Notificar cuando se completan conciliaciones</p>
                    </div>
                    <Switch
                      id="reconciliationComplete"
                      checked={notificationSettings.reconciliationComplete}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, reconciliationComplete: checked})}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="errorAlerts">Alertas de Error</Label>
                      <p className="text-sm text-gray-600">Notificar inmediatamente cuando ocurren errores</p>
                    </div>
                    <Switch
                      id="errorAlerts"
                      checked={notificationSettings.errorAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, errorAlerts: checked})}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="weeklyReports">Reportes Semanales</Label>
                      <p className="text-sm text-gray-600">Recibir resumen semanal de actividades</p>
                    </div>
                    <Switch
                      id="weeklyReports"
                      checked={notificationSettings.weeklyReports}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, weeklyReports: checked})}
                    />
                  </div>
                </div>

                <Separator />

                <Button onClick={() => handleSaveSettings('notificaciones')} className="w-full bg-primary-600 text-white hover:bg-primary-700">
                  <Save className="mr-2" size={16} />
                  Guardar Configuración de Notificaciones
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Security Settings */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-error-100 rounded-lg flex items-center justify-center">
                  <Shield className="text-error-600" size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Seguridad</h3>
                  <p className="text-sm text-gray-600">Configuraciones de seguridad y acceso</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="sessionTimeout">Timeout de Sesión (minutos)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    min="30"
                    max="480"
                    value={securitySettings.sessionTimeout}
                    onChange={(e) => setSecuritySettings({...securitySettings, sessionTimeout: e.target.value})}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="requirePasswordChange">Cambio de Contraseña Obligatorio</Label>
                      <p className="text-sm text-gray-600">Requiere cambio de contraseña cada 90 días</p>
                    </div>
                    <Switch
                      id="requirePasswordChange"
                      checked={securitySettings.requirePasswordChange}
                      onCheckedChange={(checked) => setSecuritySettings({...securitySettings, requirePasswordChange: checked})}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="twoFactorAuth">Autenticación de Dos Factores</Label>
                      <p className="text-sm text-gray-600">Habilitar 2FA para mayor seguridad</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {securitySettings.twoFactorAuth && (
                        <Badge className="bg-success-100 text-success-800">Habilitado</Badge>
                      )}
                      <Switch
                        id="twoFactorAuth"
                        checked={securitySettings.twoFactorAuth}
                        onCheckedChange={(checked) => setSecuritySettings({...securitySettings, twoFactorAuth: checked})}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="auditLogging">Registro de Auditoría</Label>
                      <p className="text-sm text-gray-600">Mantener logs detallados de acciones del usuario</p>
                    </div>
                    <Switch
                      id="auditLogging"
                      checked={securitySettings.auditLogging}
                      onCheckedChange={(checked) => setSecuritySettings({...securitySettings, auditLogging: checked})}
                    />
                  </div>
                </div>

                <Separator />

                <div className="flex space-x-3">
                  <Button onClick={() => handleSaveSettings('seguridad')} className="flex-1 bg-primary-600 text-white hover:bg-primary-700">
                    <Save className="mr-2" size={16} />
                    Guardar Configuración de Seguridad
                  </Button>
                  <Button variant="outline" className="text-error-600 hover:text-error-700">
                    <Trash2 className="mr-2" size={16} />
                    Limpiar Logs
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Status */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <SettingsIcon className="text-gray-600" size={20} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Estado del Sistema</h3>
                <p className="text-sm text-gray-600">Información del sistema y recursos</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-success-600">99.9%</p>
                <p className="text-sm text-gray-600">Disponibilidad</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-primary-600">2.4GB</p>
                <p className="text-sm text-gray-600">Uso de Memoria</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-warning-600">45%</p>
                <p className="text-sm text-gray-600">Uso de CPU</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-600">127GB</p>
                <p className="text-sm text-gray-600">Espacio en Disco</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
