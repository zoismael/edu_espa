import { DashboardLayout } from "@/components/DashboardLayout";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { GraduationCap, Trash2, Edit, Plus } from "lucide-react";

const API_URL = "http://localhost:5000/api/enseignants";

interface Enseignant {
  matricule: string;
  nom: string;
  prenoms: string;
}

const Enseignants = () => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [matricule, setMatricule] = useState("");
  const [nom, setNom] = useState("");
  const [prenoms, setPrenoms] = useState("");

  const { data: enseignants = [], isLoading } = useQuery<Enseignant[]>({
    queryKey: ['enseignants'],
    queryFn: async () => {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Erreur");
      return res.json();
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (enseignant: Partial<Enseignant>) => {
      const url = isEditing ? `${API_URL}/${matricule}` : API_URL;
      const method = isEditing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enseignant)
      });
      if (!res.ok) {
          const errorMsg = await res.json();
          throw new Error(errorMsg.error || "Erreur");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enseignants'] });
      toast.success(isEditing ? "Enseignant modifié" : "Enseignant ajouté");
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
      queryClient.invalidateQueries({ queryKey: ['enseignants'] });
      toast.success("Enseignant supprimé");
    }
  });

  const resetForm = () => {
    setMatricule("");
    setNom("");
    setPrenoms("");
    setIsEditing(false);
  };

  const handleEdit = (e: Enseignant) => {
    setMatricule(e.matricule);
    setNom(e.nom);
    setPrenoms(e.prenoms);
    setIsEditing(true);
    setIsOpen(true);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({ matricule, nom, prenoms });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-card p-6 rounded-2xl shadow-sm border">
          <div>
            <h1 className="text-3xl font-bold font-display text-foreground flex items-center gap-3">
              <GraduationCap className="h-8 w-8 text-primary" />
              Corps Enseignant
            </h1>
            <p className="text-muted-foreground mt-1">Gérez la liste des professeurs de la Mention Télécommunication.</p>
          </div>

          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <Button onClick={() => setIsOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Nouvel enseignant
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{isEditing ? "Modifier l'enseignant" : "Nouvel enseignant"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={onSubmit} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">N° Matricule</label>
                  <Input required placeholder="Ex: P123" value={matricule} onChange={e => setMatricule(e.target.value)} disabled={isEditing} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nom</label>
                  <Input required placeholder="Nom du professeur" value={nom} onChange={e => setNom(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Prénom(s)</label>
                  <Input placeholder="Prénoms" value={prenoms} onChange={e => setPrenoms(e.target.value)} />
                </div>
                <div className="flex justify-end gap-2">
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
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enseignants.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                      Aucun enseignant enregistré.
                    </TableCell>
                  </TableRow>
                ) : (
                  enseignants.map((e) => (
                    <TableRow key={e.matricule}>
                      <TableCell className="font-medium">{e.matricule}</TableCell>
                      <TableCell>{e.nom} {e.prenoms}</TableCell>
                      <TableCell className="text-right">
                         <Button variant="ghost" size="icon" onClick={() => handleEdit(e)}>
                          <Edit className="h-4 w-4 text-blue-500" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => { if(window.confirm('Supprimer cet enseignant ?')) deleteMutation.mutate(e.matricule) }}>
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

export default Enseignants;
