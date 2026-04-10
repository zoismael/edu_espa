import { DashboardLayout } from "@/components/DashboardLayout";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { BookOpen, Trash2, Edit, Plus } from "lucide-react";

const API_URL = "http://localhost:5000/api/matieres";

interface Matiere {
  id: number;
  code: string;
  nom: string;
}

const Matieres = () => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [code, setCode] = useState("");
  const [nom, setNom] = useState("");

  const { data: matieres = [], isLoading } = useQuery<Matiere[]>({
    queryKey: ['matieres'],
    queryFn: async () => {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Erreur");
      return res.json();
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (matiere: Partial<Matiere>) => {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(matiere)
      });
      if (!res.ok) {
          const errorMsg = await res.json();
          throw new Error(errorMsg.error || "Erreur");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matieres'] });
      toast.success(editingId ? "Matière modifiée" : "Matière ajoutée");
      setIsOpen(false);
      resetForm();
    },
    onError: (error: any) => toast.error(error.message)
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erreur de suppression");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matieres'] });
      toast.success("Matière supprimée");
    }
  });

  const resetForm = () => {
    setCode("");
    setNom("");
    setEditingId(null);
  };

  const handleEdit = (m: Matiere) => {
    setCode(m.code);
    setNom(m.nom);
    setEditingId(m.id);
    setIsOpen(true);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({ code, nom });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-card p-6 rounded-2xl shadow-sm border">
          <div>
            <h1 className="text-3xl font-bold font-display text-foreground flex items-center gap-3">
              <BookOpen className="h-8 w-8 text-primary" />
              Éléments Constitutifs (EC)
            </h1>
            <p className="text-muted-foreground mt-1">Gérez la base de données des matières enseignées.</p>
          </div>

          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <Button onClick={() => setIsOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Nouvel EC
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Modifier la matière" : "Nouvelle matière"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={onSubmit} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Code EC</label>
                  <Input required placeholder="Ex: TEL101" value={code} onChange={e => setCode(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nom de la matière</label>
                  <Input required placeholder="Ex: Mathématiques Appliquées" value={nom} onChange={e => setNom(e.target.value)} />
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
                  <TableHead className="w-[120px]">Code EC</TableHead>
                  <TableHead>Matière</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matieres.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                      Aucune matière configurée.
                    </TableCell>
                  </TableRow>
                ) : (
                  matieres.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium">{m.code}</TableCell>
                      <TableCell>{m.nom}</TableCell>
                      <TableCell className="text-right">
                         <Button variant="ghost" size="icon" onClick={() => handleEdit(m)}>
                          <Edit className="h-4 w-4 text-blue-500" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => { if(window.confirm('Supprimer cette matière ?')) deleteMutation.mutate(m.id) }}>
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

export default Matieres;
