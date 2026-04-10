import { DashboardLayout } from "@/components/DashboardLayout";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { GraduationCap, Plus, Edit, Trash2 } from "lucide-react";

const NOTES_API = "http://localhost:5000/api/notes";
const ETUDIANTS_API = "http://localhost:5000/api/etudiants";
const MATIERES_API = "http://localhost:5000/api/matieres";
const SEMESTRES_API = "http://localhost:5000/api/semestres";

interface Note {
  id: number;
  etudiant_matricule: string;
  etudiant_nom?: string;
  matiere_id: number;
  type_evaluation: string;
  valeur: number;
  semestre_id: number;
}

const Notes = () => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [etudiant, setEtudiant] = useState("");
  const [matiere, setMatiere] = useState("");
  const [semestre, setSemestre] = useState("");
  const [typeEval, setTypeEval] = useState("Examen");
  const [valeur, setValeur] = useState("");

  const { data: notes = [], isLoading } = useQuery<Note[]>({
    queryKey: ['notes'],
    queryFn: async () => (await fetch(NOTES_API)).json()
  });
  const { data: etudiants = [] } = useQuery({ queryKey: ['etudiants'], queryFn: async () => (await fetch(ETUDIANTS_API)).json() });
  const { data: matieres = [] } = useQuery({ queryKey: ['matieres'], queryFn: async () => (await fetch(MATIERES_API)).json() });
  const { data: semestres = [] } = useQuery({ queryKey: ['semestres'], queryFn: async () => (await fetch(SEMESTRES_API)).json() });

  const saveMutation = useMutation({
    mutationFn: async (note: Partial<Note>) => {
      const url = editingId ? `${NOTES_API}/${editingId}` : NOTES_API;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(note)
      });
      if (!res.ok) {
          const errorMsg = await res.json();
          throw new Error(errorMsg.error || "Erreur de saisie");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      toast.success(editingId ? "Note mise à jour" : "Note ajoutée");
      setIsOpen(false);
      resetForm();
    },
    onError: (error: any) => toast.error(error.message)
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`${NOTES_API}/${id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      toast.success("Note supprimée");
    }
  });

  const resetForm = () => {
    setEtudiant("");
    setMatiere("");
    setSemestre("");
    setTypeEval("Examen");
    setValeur("");
    setEditingId(null);
  };

  const handleEdit = (n: Note) => {
    setEtudiant(n.etudiant_matricule);
    setMatiere(String(n.matiere_id));
    setSemestre(String(n.semestre_id));
    setTypeEval(n.type_evaluation);
    setValeur(String(n.valeur));
    setEditingId(n.id);
    setIsOpen(true);
  };

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({ 
      etudiant_matricule: etudiant, 
      matiere_id: Number(matiere), 
      semestre_id: Number(semestre),
      type_evaluation: typeEval,
      valeur: parseFloat(valeur)
    });
  };

  const getMatiereName = (id: number) => matieres.find((m: any) => m.id === id)?.nom || 'Unknown';

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-card p-6 rounded-2xl shadow-sm border">
          <div>
            <h1 className="text-3xl font-bold font-display text-foreground flex items-center gap-3">
              <GraduationCap className="h-8 w-8 text-primary" />
              Saisie des Notes
            </h1>
            <p className="text-muted-foreground mt-1">Gérez les notes d'examens et rattrapages par matière.</p>
          </div>

          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <Button onClick={() => setIsOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Saisir une note
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Modifier la note" : "Saisir une nouvelle note"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={submitForm} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Étudiant</label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={etudiant} onChange={e => setEtudiant(e.target.value)} required disabled={editingId !== null}>
                    <option value="" disabled>-- Sélectionner --</option>
                    {etudiants.map((e: any) => <option key={e.matricule} value={e.matricule}>{e.matricule} - {e.nom}</option>)}
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Semestre</label>
                    <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={semestre} onChange={e => setSemestre(e.target.value)} required>
                      <option value="" disabled>-- Choisir --</option>
                      {semestres.map((s: any) => <option key={s.id} value={s.id}>{s.nom}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Matière</label>
                    <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={matiere} onChange={e => setMatiere(e.target.value)} required>
                      <option value="" disabled>-- Choisir --</option>
                      {matieres.map((m: any) => <option key={m.id} value={m.id}>{m.code}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                    <label className="text-sm font-medium">Type d'évaluation</label>
                    <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={typeEval} onChange={e => setTypeEval(e.target.value)} required>
                        <option value="Examen">Examen Normal</option>
                        <option value="Rattrapage">Session de Rattrapage</option>
                        <option value="CC">Contrôle Continu (CC)</option>
                    </select>
                    </div>
                    <div className="space-y-2">
                    <label className="text-sm font-medium">Note / 20</label>
                    <Input type="number" step="0.25" min="0" max="20" required placeholder="Ex: 14.5" value={valeur} onChange={e => setValeur(e.target.value)} />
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

        <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Chargement...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Étudiant</TableHead>
                  <TableHead>Matière</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Note / 20</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {notes.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8">Aucune note saisie.</TableCell></TableRow>
                ) : (
                    notes.map((n) => (
                    <TableRow key={n.id}>
                      <TableCell className="font-medium">{n.etudiant_nom}</TableCell>
                      <TableCell>{getMatiereName(n.matiere_id)}</TableCell>
                      <TableCell>
                        {n.type_evaluation === 'Rattrapage' 
                            ? <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded font-semibold">Rattrapage</span> 
                            : <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-semibold">{n.type_evaluation}</span>}
                      </TableCell>
                      <TableCell className={`text-right font-bold ${n.valeur < 10 ? 'text-red-500' : 'text-green-600'}`}>
                          {n.valeur.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                         <Button variant="ghost" size="icon" onClick={() => handleEdit(n)}><Edit className="h-4 w-4 text-blue-500" /></Button>
                         <Button variant="ghost" size="icon" onClick={() => { if(window.confirm('Supprimer ?')) deleteMutation.mutate(n.id) }}><Trash2 className="h-4 w-4 text-red-500" /></Button>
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

export default Notes;
