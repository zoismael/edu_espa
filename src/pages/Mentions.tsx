import { DashboardLayout } from "@/components/DashboardLayout";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { GraduationCap, Trash2, Edit, Plus } from "lucide-react";

const API_URL = "http://localhost:5000/api/mentions";

interface Mention {
  id: number;
  nom: string;
  parcours: string;
}

const Mentions = () => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nom, setNom] = useState("Télécommunication");
  const [parcours, setParcours] = useState("");

  const { data: mentions = [], isLoading } = useQuery<Mention[]>({
    queryKey: ['mentions'],
    queryFn: async () => {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Erreur de récupération");
      return res.json();
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (mention: Partial<Mention>) => {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mention)
      });
      if (!res.ok) throw new Error("Erreur d'enregistrement");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentions'] });
      toast.success(editingId ? "Parcours modifié" : "Parcours ajouté");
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
      queryClient.invalidateQueries({ queryKey: ['mentions'] });
      toast.success("Parcours supprimé");
    }
  });

  const resetForm = () => {
    setNom("Télécommunication");
    setParcours("");
    setEditingId(null);
  };

  const handleEdit = (m: Mention) => {
    setNom(m.nom);
    setParcours(m.parcours);
    setEditingId(m.id);
    setIsOpen(true);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({ nom, parcours });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-card p-6 rounded-2xl shadow-sm border">
          <div>
            <h1 className="text-3xl font-bold font-display text-foreground flex items-center gap-3">
              <GraduationCap className="h-8 w-8 text-primary" />
              Mentions & Parcours
            </h1>
            <p className="text-muted-foreground mt-1">
              Gérez les parcours disponibles au sein du département.
            </p>
          </div>

          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <Button onClick={() => setIsOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Ajouter un Parcours
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Modifier le parcours" : "Nouveau parcours"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={onSubmit} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nom de la Mention</label>
                  <Input 
                    required 
                    placeholder="Ex: Télécommunication" 
                    value={nom} 
                    onChange={e => setNom(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nom du Parcours</label>
                  <Input 
                    required 
                    placeholder="Ex: Réseaux" 
                    value={parcours} 
                    onChange={e => setParcours(e.target.value)} 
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
                  <TableHead className="w-[80px]">ID</TableHead>
                  <TableHead>Mention</TableHead>
                  <TableHead>Parcours</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mentions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      Aucun parcours configuré.
                    </TableCell>
                  </TableRow>
                ) : (
                  mentions.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium">{m.id}</TableCell>
                      <TableCell>{m.nom}</TableCell>
                      <TableCell>{m.parcours}</TableCell>
                      <TableCell className="text-right">
                         <Button variant="ghost" size="icon" onClick={() => handleEdit(m)}>
                          <Edit className="h-4 w-4 text-blue-500" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => { if(window.confirm('Voulez-vous supprimer ce parcours ?')) deleteMutation.mutate(m.id) }}>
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

export default Mentions;
