import { DashboardLayout } from "@/components/DashboardLayout";
import { Settings } from "lucide-react";

const Parametres = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground flex items-center gap-3">
            <Settings className="h-8 w-8 text-primary" />
            Paramètres
          </h1>
          <p className="text-muted-foreground mt-1">
            Configuration globale de la plateforme.
          </p>
        </div>
        
        <div className="bg-card w-full h-[500px] border rounded-xl flex items-center justify-center text-muted-foreground">
          <div className="text-center space-y-2">
            <Settings className="h-12 w-12 mx-auto text-muted-foreground/30" />
            <p className="text-lg">Réglages en construction...</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Parametres;
