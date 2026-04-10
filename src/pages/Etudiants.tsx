import { DashboardLayout } from "@/components/DashboardLayout";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Users, Trash2, Edit, Plus } from "lucide-react";

const API_URL = "http://localhost:5000/api/etudiants";
const SEMESTRES_API = "http://localhost:5000/api/semestres";
const MENTIONS_API = "http://localhost:5000/api/mentions";

interface Etudiant {
  matricule: string;
  nom: string;
  prenoms: string;
  semestre_id: number;
  semestre_nom?: string;
  mention_id: number;
  mention_nom?: string;
  parcours?: string;
}

const Etudiants = () => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // States pour le formulaire
  const [matricule, setMatricule] = useState("");
  const [nom, setNom] = useState("");
  const [prenoms, setPrenoms] = useState("");
  const [semestreId, setSemestreId] = useState("");
  const [mentionId, setMentionId] = useState("");

  const { data: etudiants = [], isLoading } = useQuery<Etudiant[]>({
    queryKey: ['etudiants'],
    queryFn: async () => {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Erreur");
      return res.json();
    }
  });

  const { data: semestres = [] } = useQuery({
    queryKey: ['semestres'],
    queryFn: async () => (await fetch(SEMESTRES_API)).json()
  });

  const { data: mentions = [] } = useQuery({
    queryKey: ['mentions'],
    queryFn: async () => (await fetch(MENTIONS_API)).json()
  });

  const saveMutation = useMutation({
    mutationFn: async (etudiant: Partial<Etudiant>) => {
      const url = isEditing ? `${API_URL}/${matricule}` : API_URL;
      const method = isEditing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(etudiant)
      });
      if (!res.ok) {
          const errorMsg = await res.json();
          throw new Error(errorMsg.error || "Erreur");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['etudiants'] });
      toast.success(isEditing ? "Étudiant modifié" : "Étudiant ajouté");
      setIsOpen(false);
      resetForm();
    },
    onError: (error: any) => toast.error(error.message)
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erreur de suppression");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['etudiants'] });
      toast.success("Étudiant supprimé");
    }
  });

  const resetForm = () => {
    setMatricule("");
    setNom("");
    setPrenoms("");
    setSemestreId("");
    setMentionId("");
    setIsEditing(false);
  };

  const handleEdit = (e: Etudiant) => {
    setMatricule(e.matricule);
    setNom(e.nom);
    setPrenoms(e.prenoms);
    setSemestreId(String(e.semestre_id));
    setMentionId(String(e.mention_id));
    setIsEditing(true);
    setIsOpen(true);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(!semestreId || !mentionId) {
        toast.error("Veuillez sélectionner un semestre et un parcours");
        return;
    }
    saveMutation.mutate({ 
        matricule, nom, prenoms, 
        semestre_id: Number(semestreId), 
        mention_id: Number(mentionId) 
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-card p-6 rounded-2xl shadow-sm border">
          <div>
            <h1 className="text-3xl font-bold font-display text-foreground flex items-center gap-3">
              <Users className="h-8 w-8 text-primary" />
              Gestion des Étudiants
            </h1>
            <p className="text-muted-foreground mt-1">Consultez et gérez la liste des étudiants inscrits.</p>
          </div>

          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <Button onClick={() => setIsOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Nouvel étudiant
            </Button>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{isEditing ? "Modifier l'étudiant" : "Nouveau étudiant"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={onSubmit} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">N° Matricule</label>
                  <Input required placeholder="Ex: 1234V" value={matricule} onChange={e => setMatricule(e.target.value)} disabled={isEditing} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nom</label>
                  <Input required placeholder="Ex: RAKOTO" value={nom} onChange={e => setNom(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Prénom(s)</label>
                  <Input placeholder="Ex: Jean" value={prenoms} onChange={e => setPrenoms(e.target.value)} />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Semestre inscrit</label>
                  <select 
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={semestreId} onChange={e => setSemestreId(e.target.value)} required>
                    <option value="" disabled>-- Choisir le semestre --</option>
                    {semestres.map((s: any) => (
                        <option key={s.id} value={s.id}>{s.nom}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Mention / Parcours</label>
                  <select 
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={mentionId} onChange={e => setMentionId(e.target.value)} required>
                    <option value="" disabled>-- Choisir le parcours --</option>
                    {mentions.map((m: any) => (
                        <option key={m.id} value={m.id}>{m.nom} - {m.parcours}</option>
                    ))}
                  </select>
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
                  <TableHead className="w-[120px]">Matricule</TableHead>
                  <TableHead>Nom complet</TableHead>
                  <TableHead>Semestre</TableHead>
                  <TableHead>Parcours</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {etudiants.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      Aucun étudiant inscrit.
                    </TableCell>
                  </TableRow>
                ) : (
                  etudiants.map((e) => (
                    <TableRow key={e.matricule}>
                      <TableCell className="font-medium">{e.matricule}</TableCell>
                      <TableCell>{e.nom} {e.prenoms}</TableCell>
                      <TableCell><span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">{e.semestre_nom}</span></TableCell>
                      <TableCell>{e.mention_nom} - {e.parcours}</TableCell>
                      <TableCell className="text-right">
                         <Button variant="ghost" size="icon" onClick={() => handleEdit(e)}>
                          <Edit className="h-4 w-4 text-blue-500" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => { if(window.confirm('Supprimer cet étudiant ?')) deleteMutation.mutate(e.matricule) }}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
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

export default Etudiants;
