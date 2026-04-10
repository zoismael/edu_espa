import { DashboardLayout } from "@/components/DashboardLayout";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { CalendarRange, Trash2, Edit, Plus } from "lucide-react";

const API_URL = "http://localhost:5000/api/semestres";

interface Semestre {
  id: number;
  nom: string;
}

const Semestres = () => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nom, setNom] = useState("");

  const { data: semestres = [], isLoading } = useQuery<Semestre[]>({
    queryKey: ['semestres'],
    queryFn: async () => {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Erreur de récupération");
      return res.json();
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (semestre: Partial<Semestre>) => {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(semestre)
      });
      if (!res.ok) throw new Error("Erreur d'enregistrement");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['semestres'] });
      toast.success(editingId ? "Semestre modifié" : "Semestre ajouté");
      setIsOpen(false);
      resetForm();
    },
    onError: () => toast.error("Une erreur s'est produite")
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erreur de suppression");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['semestres'] });
      toast.success("Semestre supprimé");
    }
  });

  const resetForm = () => {
    setNom("");
    setEditingId(null);
  };

  const handleEdit = (s: Semestre) => {
    setNom(s.nom);
    setEditingId(s.id);
    setIsOpen(true);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({ nom });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-card p-6 rounded-2xl shadow-sm border">
          <div>
            <h1 className="text-3xl font-bold font-display text-foreground flex items-center gap-3">
              <CalendarRange className="h-8 w-8 text-primary" />
              Configuration des Semestres
            </h1>
            <p className="text-muted-foreground mt-1">
              Gérez les semestres académiques (ex: S1, S2...).
            </p>
          </div>

          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <Button onClick={() => setIsOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Ajouter un Semestre
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Modifier le semestre" : "Nouveau semestre"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={onSubmit} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nom du Semestre</label>
                  <Input 
                    required 
                    placeholder="Ex: S1" 
                    value={nom} 
                    onChange={e => setNom(e.target.value)} 
                  />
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
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead>Semestre</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {semestres.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                      Aucun semestre configuré. Ajoutez-en un pour commencer.
                    </TableCell>
                  </TableRow>
                ) : (
                  semestres.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.id}</TableCell>
                      <TableCell>{s.nom}</TableCell>
                      <TableCell className="text-right">
                         <Button variant="ghost" size="icon" onClick={() => handleEdit(s)}>
                          <Edit className="h-4 w-4 text-blue-500" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => { if(window.confirm('Voulez-vous supprimer ce semestre ?')) deleteMutation.mutate(s.id) }}>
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

export default Semestres;
