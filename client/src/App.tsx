import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import UploadFiles from "@/pages/upload-files";
import Reconciliations from "@/pages/reconciliations";
import Reports from "@/pages/reports";
import Settings from "@/pages/settings";
import Sidebar from "@/components/layout/sidebar";

// VAS_NEGOCIO Pages
import IntegradoresPage from "@/pages/vas-negocio/integradores";
import ServiciosPage from "@/pages/vas-negocio/servicios";
import SubserviciosPage from "@/pages/vas-negocio/subservicios";
import ShortCodesPage from "@/pages/vas-negocio/shortcodes";
import ContentIdsPage from "@/pages/vas-negocio/contentids";
import TiposSmsPage from "@/pages/vas-negocio/tipos-sms";

function Router() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/upload" component={UploadFiles} />
          <Route path="/vas-negocio/integradores" component={IntegradoresPage} />
          <Route path="/vas-negocio/servicios" component={ServiciosPage} />
          <Route path="/vas-negocio/subservicios" component={SubserviciosPage} />
          <Route path="/vas-negocio/shortcodes" component={ShortCodesPage} />
          <Route path="/vas-negocio/contentids" component={ContentIdsPage} />
          <Route path="/vas-negocio/tipos-sms" component={TiposSmsPage} />
          <Route path="/reconciliations" component={Reconciliations} />
          <Route path="/reports" component={Reports} />
          <Route path="/settings" component={Settings} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
