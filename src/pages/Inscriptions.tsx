import { DashboardLayout } from "@/components/DashboardLayout";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ClipboardList, Plus, Edit, Trash2 } from "lucide-react";

// APIs
const INSCRIPTIONS_API = "http://localhost:5000/api/inscriptions";
const ETUDIANTS_API = "http://localhost:5000/api/etudiants";
const SEMESTRES_API = "http://localhost:5000/api/semestres";

interface Inscription {
  id: number;
  etudiant_matricule: string;
  etudiant_nom?: string;
  annee_universitaire: string;
  semestre_id: number;
  semestre_nom?: string;
  frais_payes: boolean;
  date_inscription?: string;
}

const Inscriptions = () => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form states
  const [etudiant, setEtudiant] = useState("");
  const [annee, setAnnee] = useState("2024-2025");
  const [semestre, setSemestre] = useState("");
  const [fraisPayes, setFraisPayes] = useState(false);

  // Queries
  const { data: inscriptions = [], isLoading } = useQuery<Inscription[]>({
    queryKey: ['inscriptions'],
    queryFn: async () => (await fetch(INSCRIPTIONS_API)).json()
  });

  const { data: etudiants = [] } = useQuery({
    queryKey: ['etudiants'],
    queryFn: async () => (await fetch(ETUDIANTS_API)).json()
  });

  const { data: semestres = [] } = useQuery({
    queryKey: ['semestres'],
    queryFn: async () => (await fetch(SEMESTRES_API)).json()
  });

  const saveMutation = useMutation({
    mutationFn: async (insc: Partial<Inscription>) => {
      const url = editingId ? `${INSCRIPTIONS_API}/${editingId}` : INSCRIPTIONS_API;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(insc)
      });
      if (!res.ok) throw new Error("Erreur");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inscriptions'] });
      toast.success(editingId ? "Inscription modifiée" : "Inscription validée");
      setIsOpen(false);
      resetForm();
    },
    onError: () => toast.error("Une erreur s'est produite")
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`${INSCRIPTIONS_API}/${id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inscriptions'] });
      toast.success("Inscription supprimée");
    }
  });

  const resetForm = () => {
    setEtudiant("");
    setAnnee("2024-2025");
    setSemestre("");
    setFraisPayes(false);
    setEditingId(null);
  };

  const handleEdit = (insc: Inscription) => {
    setEtudiant(insc.etudiant_matricule);
    setAnnee(insc.annee_universitaire);
    setSemestre(String(insc.semestre_id));
    setFraisPayes(insc.frais_payes);
    setEditingId(insc.id);
    setIsOpen(true);
  };

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({ 
      etudiant_matricule: etudiant, 
      annee_universitaire: annee, 
      semestre_id: Number(semestre), 
      frais_payes: fraisPayes 
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-card p-6 rounded-2xl shadow-sm border">
          <div>
            <h1 className="text-3xl font-bold font-display text-foreground flex items-center gap-3">
              <ClipboardList className="h-8 w-8 text-primary" />
              Historique des Inscriptions
            </h1>
            <p className="text-muted-foreground mt-1">Gérez le statut de réinscription et de paiement pour chaque année académique.</p>
          </div>

          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <Button onClick={() => setIsOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Nouvelle déclaration
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Modifier l'inscription" : "Enregistrer une inscription"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={submitForm} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Étudiant</label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={etudiant} onChange={e => setEtudiant(e.target.value)} required disabled={editingId !== null}>
                    <option value="" disabled>-- Sélectionner --</option>
                    {etudiants.map((e: any) => (
                      <option key={e.matricule} value={e.matricule}>{e.matricule} - {e.nom} {e.prenoms}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Année universitaire</label>
                  <Input required placeholder="2024-2025" value={annee} onChange={e => setAnnee(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Semestre inscrit</label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={semestre} onChange={e => setSemestre(e.target.value)} required>
                    <option value="" disabled>-- Sélectionner --</option>
                    {semestres.map((s: any) => (
                      <option key={s.id} value={s.id}>{s.nom}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center space-x-2 mt-4">
                  <input type="checkbox" id="frais" checked={fraisPayes} onChange={e => setFraisPayes(e.target.checked)} className="h-4 w-4 rounded border-gray-300" />
                  <label htmlFor="frais" className="text-sm font-medium">Droit de scolarité payé</label>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Annuler</Button>
                  <Button type="submit" disabled={saveMutation.isPending}>Enregistrer</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Chargement...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Étudiant</TableHead>
                  <TableHead>Année Univ.</TableHead>
                  <TableHead>Semestre</TableHead>
                  <TableHead>Statut Paiment</TableHead>
                  <TableHead>Date d'opération</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inscriptions.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">Aucune inscription enregistrée.</TableCell></TableRow>
                ) : (
                    inscriptions.map((i) => (
                    <TableRow key={i.id}>
                      <TableCell className="font-medium">{i.etudiant_matricule} - {i.etudiant_nom}</TableCell>
                      <TableCell>{i.annee_universitaire}</TableCell>
                      <TableCell><span className="text-xs bg-gray-100 px-2 py-1 rounded">{i.semestre_nom}</span></TableCell>
                      <TableCell>
                        {i.frais_payes 
                          ? <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-semibold">Validé Payé</span>
                          : <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded font-semibold">En attente</span>}
                      </TableCell>
                      <TableCell>{i.date_inscription?.substring(0, 10)}</TableCell>
                      <TableCell className="text-right">
                         <Button variant="ghost" size="icon" onClick={() => handleEdit(i)}><Edit className="h-4 w-4 text-blue-500" /></Button>
                         <Button variant="ghost" size="icon" onClick={() => { if(window.confirm('Supprimer ?')) deleteMutation.mutate(i.id) }}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Inscriptions;
