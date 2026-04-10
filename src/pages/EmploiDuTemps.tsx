import { DashboardLayout } from "@/components/DashboardLayout";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Calendar as CalendarIcon, Plus, Trash2 } from "lucide-react";

const SEANCES_API = "http://localhost:5000/api/seances";
const SEMESTRES_API = "http://localhost:5000/api/semestres";
// Wait, we need an endpoint to fetch 'enseignements' (link between prof and matiere) to schedule them,
// but since I didn't create a pure route for enseignements, I will mock the selection
// or I can just use raw matieres for now if enseignement is hard to select.
// Wait, the API relies on 'enseignement_id' 

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

interface Seance {
  id: number;
  enseignement_id: number;
  matiere_nom: string;
  professeur_nom: string;
  jour_semaine: string;
  heure_debut: string;
  heure_fin: string;
  salle: string;
  semestre_id: number;
}

const EmploiDuTemps = () => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSemestre, setSelectedSemestre] = useState<string>("1"); // default S1
  
  // Variables de formulaire
  const [enseignementId, setEnseignementId] = useState("");
  const [jour, setJour] = useState("Lundi");
  const [debut, setDebut] = useState("08:00");
  const [fin, setFin] = useState("10:00");
  const [salle, setSalle] = useState("");

  const { data: semestres = [] } = useQuery({ queryKey: ['semestres'], queryFn: async () => (await fetch(SEMESTRES_API)).json() });
  
  const { data: seances = [], isLoading } = useQuery<Seance[]>({
    queryKey: ['seances', selectedSemestre],
    queryFn: async () => {
      const res = await fetch(`${SEANCES_API}?semestre_id=${selectedSemestre}`);
      return res.json();
    },
    enabled: !!selectedSemestre
  });

  const saveMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await fetch(SEANCES_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Erreur");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seances'] });
      toast.success("Séance ajoutée au planning");
      setIsOpen(false);
    },
    onError: () => toast.error("Erreur d'ajout de la séance")
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`${SEANCES_API}/${id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seances'] });
      toast.success("Séance supprimée");
    }
  });

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({ 
      enseignement_id: Number(enseignementId), 
      jour_semaine: jour, 
      heure_debut: debut, 
      heure_fin: fin,
      salle: salle
    });
  };

  // Grouper les séances par jour
  const getSeancesForJour = (j: string) => {
    return seances.filter(s => s.jour_semaine === j).sort((a,b) => a.heure_debut.localeCompare(b.heure_debut));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-card p-6 rounded-2xl shadow-sm border">
          <div>
            <h1 className="text-3xl font-bold font-display text-foreground flex items-center gap-3">
              <CalendarIcon className="h-8 w-8 text-primary" />
              Emploi du Temps Interactif
            </h1>
            <p className="text-muted-foreground mt-1">Planifiez et consultez les séances de cours par Semestre.</p>
          </div>

          <div className="flex gap-4">
             <select 
                className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedSemestre} onChange={e => setSelectedSemestre(e.target.value)}>
                {semestres.map((s: any) => <option key={s.id} value={s.id}>Planning {s.nom}</option>)}
             </select>

            <Button onClick={() => setIsOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Ajouter une séance
            </Button>
          </div>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Programmer un cours</DialogTitle>
                <p className="text-xs text-muted-foreground">Note: L'ID Enseignement (liaison prof-matière) est nécessaire.</p>
              </DialogHeader>
              <form onSubmit={submitForm} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">ID de l'Enseignement (Prof-Matière)</label>
                  <Input type="number" required placeholder="Ex: 1 ou 2 (créé via DB)" value={enseignementId} onChange={e => setEnseignementId(e.target.value)} />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Jour</label>
                    <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={jour} onChange={e => setJour(e.target.value)} required>
                      {JOURS.map(j => <option key={j} value={j}>{j}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Salle</label>
                    <Input required placeholder="Ex: Salle 103" value={salle} onChange={e => setSalle(e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                    <label className="text-sm font-medium">Heure de début</label>
                    <Input type="time" required value={debut} onChange={e => setDebut(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                    <label className="text-sm font-medium">Heure de fin</label>
                    <Input type="time" required value={fin} onChange={e => setFin(e.target.value)} />
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Annuler</Button>
                  <Button type="submit" disabled={saveMutation.isPending}>Enregistrer</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* CALENDRIER INTERACTIF */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
           {isLoading ? (
               <div className="p-8 col-span-full text-center text-muted-foreground">Chargement de l'emploi du temps...</div>
           ) : (
               JOURS.map(jour => {
                   const daySeances = getSeancesForJour(jour);
                   return (
                       <div key={jour} className="bg-card border rounded-xl shadow-sm overflow-hidden flex flex-col">
                           <div className="bg-muted p-4 border-b font-bold text-lg text-center text-foreground">{jour}</div>
                           <div className="p-4 flex-1 space-y-3 bg-secondary/20">
                               {daySeances.length === 0 ? (
                                   <div className="text-center text-sm text-muted-foreground py-6 italic">Aucun cours</div>
                               ) : (
                                   daySeances.map(seance => (
                                       <div key={seance.id} className="bg-background relative border-l-4 border-primary p-3 rounded shadow-sm group">
                                           <div className="flex justify-between items-start">
                                               <div>
                                                   <p className="font-bold text-primary">{seance.heure_debut} - {seance.heure_fin}</p>
                                                   <p className="font-semibold text-sm mt-1">{seance.matiere_nom}</p>
                                                   <p className="text-xs text-muted-foreground mt-1">Prof: {seance.professeur_nom}</p>
                                                   <p className="text-xs bg-muted inline-block px-1.5 py-0.5 rounded mt-2">{seance.salle}</p>
                                               </div>
                                               <button onClick={() => { if(window.confirm('Supprimer ce cours ?')) deleteMutation.mutate(seance.id) }} 
                                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-red-500 hover:bg-red-50 rounded">
                                                   <Trash2 className="h-4 w-4" />
                                               </button>
                                           </div>
                                       </div>
                                   ))
                               )}
                           </div>
                       </div>
                   )
               })
           )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EmploiDuTemps;
