import { DashboardLayout } from "@/components/DashboardLayout";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, GraduationCap, BookOpen, CalendarDays, ClipboardCheck, TrendingUp } from "lucide-react";

const Dashboard = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground">Tableau de bord</h1>
          <p className="text-muted-foreground mt-1">
            Bienvenue sur la plateforme de gestion académique — Mention Télécommunication
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Étudiants inscrits"
            value={248}
            icon={Users}
            description="Semestre en cours"
            trend="+12 ce mois"
            trendUp
          />
          <StatCard
            title="Enseignants"
            value={32}
            icon={GraduationCap}
            description="Actifs ce semestre"
          />
          <StatCard
            title="Matières (EC)"
            value={45}
            icon={BookOpen}
            description="Unités d'enseignement"
          />
          <StatCard
            title="Taux de présence"
            value="87%"
            icon={ClipboardCheck}
            description="Moyenne générale"
            trend="+3% vs mois dernier"
            trendUp
          />
        </div>

        {/* Content Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-display">
                <CalendarDays className="h-5 w-5 text-primary" />
                Emploi du temps — Aujourd'hui
              </CardTitle>
              <CardDescription>Cours et événements programmés</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { time: "08:00 - 10:00", subject: "Transmission numérique", room: "Salle A12", prof: "Dr. Rakoto" },
                  { time: "10:15 - 12:15", subject: "Réseaux TCP/IP", room: "Labo B3", prof: "Pr. Andria" },
                  { time: "14:00 - 16:00", subject: "Traitement du signal", room: "Salle A08", prof: "Dr. Rabe" },
                  { time: "16:15 - 18:15", subject: "TP Antennes", room: "Labo C1", prof: "M. Hery" },
                ].map((course, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                    <div className="text-xs font-medium text-primary min-w-[100px]">{course.time}</div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{course.subject}</p>
                      <p className="text-xs text-muted-foreground">{course.prof} — {course.room}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-display">
                <TrendingUp className="h-5 w-5 text-secondary" />
                Activité récente
              </CardTitle>
              <CardDescription>Dernières actions sur la plateforme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { action: "Nouvelles notes publiées", detail: "Transmission numérique — CC2", time: "Il y a 2h" },
                  { action: "Inscription validée", detail: "3 étudiants — S7 Telecom", time: "Il y a 5h" },
                  { action: "Emploi du temps modifié", detail: "Semaine 14 — Labo B3", time: "Hier" },
                  { action: "Examen programmé", detail: "Réseaux TCP/IP — 15 avril", time: "Hier" },
                  { action: "Document ajouté", detail: "Cours Antennes — Chapitre 4", time: "Il y a 2j" },
                ].map((item, i) => (
                  <div key={i} className="flex items-start justify-between p-3 rounded-lg bg-muted/50">
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.action}</p>
                      <p className="text-xs text-muted-foreground">{item.detail}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">{item.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
