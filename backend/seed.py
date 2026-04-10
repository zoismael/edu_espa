import os
from app import app, db
from models import Semestre, Mention, Matiere, Etudiant, Enseignant, Enseignement

def seed_data():
    with app.app_context():
        print("Création des tables si elles n'existent pas...")
        db.create_all()

        print("Nettoyage de la base de données existante...")
        db.session.query(Enseignement).delete()
        db.session.query(Etudiant).delete()
        db.session.query(Matiere).delete()
        db.session.query(Enseignant).delete()
        db.session.query(Mention).delete()
        db.session.query(Semestre).delete()

        print("Ajout des Semestres (S1 à S10)...")
        semestres_noms = [f"S{i}" for i in range(1, 11)]
        semestres = []
        for nom in semestres_noms:
            s = Semestre(nom=nom)
            db.session.add(s)
            semestres.append(s)
        
        db.session.commit()

        print("Ajout des Mentions et Parcours...")
        m1 = Mention(nom="Télécommunication", parcours="Réseaux")
        m2 = Mention(nom="Télécommunication", parcours="Systèmes")
        m3 = Mention(nom="Télécommunication", parcours="Électronique")
        db.session.add_all([m1, m2, m3])
        db.session.commit()

        print("Ajout des Matières (EC)...")
        mat1 = Matiere(code="TEL101", nom="Mathématiques Appliquées")
        mat2 = Matiere(code="TEL102", nom="Théorie du signal")
        mat3 = Matiere(code="TEL103", nom="Réseaux Informatiques")
        db.session.add_all([mat1, mat2, mat3])
        db.session.commit()

        print("Ajout des Enseignants...")
        prof1 = Enseignant(matricule="P001", nom="RAKOTO", prenoms="Jean")
        prof2 = Enseignant(matricule="P002", nom="ANDRIA", prenoms="Hery")
        db.session.add_all([prof1, prof2])
        db.session.commit()

        print("Ajout des Étudiants...")
        # Lier un étudiant au premier semestre et premier parcours
        e1 = Etudiant(matricule="1234V", nom="RABE", prenoms="Mialy", semestre_id=semestres[0].id, mention_id=m1.id)
        e2 = Etudiant(matricule="5678V", nom="RAKOTOARISOA", prenoms="Tojo", semestre_id=semestres[0].id, mention_id=m2.id)
        e3 = Etudiant(matricule="9012A", nom="RASOA", prenoms="Fanja", semestre_id=semestres[2].id, mention_id=m1.id)
        db.session.add_all([e1, e2, e3])
        db.session.commit()

        print("Assignation des Enseignements (Prof -> Matière -> Semestre)...")
        ens1 = Enseignement(enseignant_id=prof1.matricule, matiere_id=mat1.id, semestre_id=semestres[0].id)
        ens2 = Enseignement(enseignant_id=prof2.matricule, matiere_id=mat3.id, semestre_id=semestres[0].id)
        db.session.add_all([ens1, ens2])
        db.session.commit()

        print("✅ Base de données peuplée avec succès !")

if __name__ == '__main__':
    seed_data()
