import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import Etudiants from "./pages/Etudiants";
import Enseignants from "./pages/Enseignants";
import Matieres from "./pages/Matieres";
import EmploiDuTemps from "./pages/EmploiDuTemps";
import Inscriptions from "./pages/Inscriptions";
import Notes from "./pages/Notes";
import Notifications from "./pages/Notifications";
import Parametres from "./pages/Parametres";
import Semestres from "./pages/Semestres";
import Mentions from "./pages/Mentions";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/etudiants" element={<Etudiants />} />
          <Route path="/enseignants" element={<Enseignants />} />
          <Route path="/matieres" element={<Matieres />} />
          <Route path="/emploi-du-temps" element={<EmploiDuTemps />} />
          <Route path="/inscriptions" element={<Inscriptions />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/parametres" element={<Parametres />} />
          <Route path="/semestres" element={<Semestres />} />
          <Route path="/mentions" element={<Mentions />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
