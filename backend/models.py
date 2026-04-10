from extensions import db

class Semestre(db.Model):
    __tablename__ = 'semestres'
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(50), nullable=False, unique=True) # Ex: S1, S2...
    
    # Relations
    etudiants = db.relationship('Etudiant', backref='semestre', lazy=True)
    enseignements = db.relationship('Enseignement', backref='semestre', lazy=True)

class Mention(db.Model):
    __tablename__ = 'mentions'
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(100), nullable=False) # Ex: Télécommunication
    parcours = db.Column(db.String(100), nullable=False) # Ex: Réseaux

    # Relations
    etudiants = db.relationship('Etudiant', backref='mention', lazy=True)

class Matiere(db.Model):
    __tablename__ = 'matieres'
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(20), nullable=False, unique=True)
    nom = db.Column(db.String(150), nullable=False)

    # Relations
    enseignements = db.relationship('Enseignement', backref='matiere', lazy=True)

class Etudiant(db.Model):
    __tablename__ = 'etudiants'
    matricule = db.Column(db.String(50), primary_key=True)
    nom = db.Column(db.String(100), nullable=False)
    prenoms = db.Column(db.String(150))
    
    # Foreign Keys
    semestre_id = db.Column(db.Integer, db.ForeignKey('semestres.id'), nullable=False)
    mention_id = db.Column(db.Integer, db.ForeignKey('mentions.id'), nullable=False)

class Enseignant(db.Model):
    __tablename__ = 'enseignants'
    matricule = db.Column(db.String(50), primary_key=True)
    nom = db.Column(db.String(100), nullable=False)
    prenoms = db.Column(db.String(150))

    # Relations
    enseignements = db.relationship('Enseignement', backref='enseignant', lazy=True)

class Enseignement(db.Model):
    __tablename__ = 'enseignements'
    id = db.Column(db.Integer, primary_key=True)
    enseignant_id = db.Column(db.String(50), db.ForeignKey('enseignants.matricule'), nullable=False)
    matiere_id = db.Column(db.Integer, db.ForeignKey('matieres.id'), nullable=False)
    semestre_id = db.Column(db.Integer, db.ForeignKey('semestres.id'), nullable=False)

class Inscription(db.Model):
    __tablename__ = 'inscriptions'
    id = db.Column(db.Integer, primary_key=True)
    etudiant_matricule = db.Column(db.String(50), db.ForeignKey('etudiants.matricule'), nullable=False)
    annee_universitaire = db.Column(db.String(20), nullable=False) # Ex: 2024-2025
    semestre_id = db.Column(db.Integer, db.ForeignKey('semestres.id'), nullable=False)
    frais_payes = db.Column(db.Boolean, default=False)
    date_inscription = db.Column(db.DateTime, server_default=db.func.now())

    # Relations
    etudiant = db.relationship('Etudiant', backref='inscriptions')
    semestre = db.relationship('Semestre', foreign_keys=[semestre_id])

class Note(db.Model):
    __tablename__ = 'notes'
    id = db.Column(db.Integer, primary_key=True)
    etudiant_matricule = db.Column(db.String(50), db.ForeignKey('etudiants.matricule'), nullable=False)
    matiere_id = db.Column(db.Integer, db.ForeignKey('matieres.id'), nullable=False)
    type_evaluation = db.Column(db.String(20), nullable=False) # Examen, Rattrapage
    valeur = db.Column(db.Float, nullable=False) # Note / 20
    semestre_id = db.Column(db.Integer, db.ForeignKey('semestres.id'), nullable=False)

    # Relations
    etudiant = db.relationship('Etudiant', backref='cotes')
    matiere = db.relationship('Matiere', backref='cotes')

class Seance(db.Model):
    __tablename__ = 'seances'
    id = db.Column(db.Integer, primary_key=True)
    enseignement_id = db.Column(db.Integer, db.ForeignKey('enseignements.id'), nullable=False)
    jour_semaine = db.Column(db.String(20), nullable=False) # Lundi, Mardi...
    heure_debut = db.Column(db.String(10), nullable=False) # 08:00
    heure_fin = db.Column(db.String(10), nullable=False) # 10:00
    salle = db.Column(db.String(50), nullable=True)

    enseignement = db.relationship('Enseignement', backref='seances')
