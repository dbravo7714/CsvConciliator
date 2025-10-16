import { Link, useLocation } from "wouter";
import { Database, BarChart3, Upload, Network, Scale, FileText, Settings, User, ChevronDown, ChevronRight, Building, Server, Layers, Hash, Tag, MessageSquare } from "lucide-react";
import { useState } from "react";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Cargar Archivos", href: "/upload", icon: Upload },
  { 
    name: "VAS_NEGOCIO", 
    href: "/vas-negocio", 
    icon: Network,
    submenu: [
      { name: "Integradores", href: "/vas-negocio/integradores", icon: Building },
      { name: "Servicios", href: "/vas-negocio/servicios", icon: Server },
      { name: "Subservicios", href: "/vas-negocio/subservicios", icon: Layers },
      { name: "Short Code", href: "/vas-negocio/shortcodes", icon: Hash },
      { name: "Content Id", href: "/vas-negocio/contentids", icon: Tag },
      { name: "Tipo de SMS", href: "/vas-negocio/tipos-sms", icon: MessageSquare },
    ]
  },
  { name: "Conciliaciones", href: "/reconciliations", icon: Scale },
  { name: "Reportes", href: "/reports", icon: FileText },
  { name: "Configuración", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const [location] = useLocation();
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});

  const toggleMenu = (menuName: string) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuName]: !prev[menuName]
    }));
  };

  const isSubmenuActive = (item: any) => {
    if (!item.submenu) return false;
    return item.submenu.some((subItem: any) => location === subItem.href);
  };

  return (
    <aside className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
            <Database className="text-white" size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">DataRecon Pro</h1>
            <p className="text-sm text-gray-500">v1.0.0</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href;
          const hasSubmenu = !!item.submenu;
          const isExpanded = expandedMenus[item.name];
          const isSubmenuItemActive = isSubmenuActive(item);
          const Icon = item.icon;
          
          return (
            <div key={item.name}>
              {hasSubmenu ? (
                <button
                  onClick={() => toggleMenu(item.name)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive || isSubmenuItemActive
                      ? "text-primary-600 bg-primary-50"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon size={20} />
                    <span>{item.name}</span>
                  </div>
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
              ) : (
                <Link href={item.href}>
                  <div
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "text-primary-600 bg-primary-50"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.name}</span>
                  </div>
                </Link>
              )}
              
              {hasSubmenu && isExpanded && (
                <div className="ml-4 mt-2 space-y-1">
                  {item.submenu?.map((subItem) => {
                    const isSubActive = location === subItem.href;
                    const SubIcon = subItem.icon;
                    
                    return (
                      <Link key={subItem.name} href={subItem.href}>
                        <div
                          className={`flex items-center space-x-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                            isSubActive
                              ? "text-primary-600 bg-primary-50"
                              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                          }`}
                        >
                          <SubIcon size={16} />
                          <span>{subItem.name}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3 px-4 py-3">
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <User className="text-gray-600" size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">Admin User</p>
            <p className="text-xs text-gray-500">Administrador</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
