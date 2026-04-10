from flask import Blueprint, request, jsonify
from models import Note, Etudiant, Matiere
from extensions import db

notes_bp = Blueprint('notes', __name__)

@notes_bp.route('/', methods=['GET'])
def get_notes():
    # Options pour filtrer par matiere_id ou semestre_id
    matiere_id = request.args.get('matiere_id')
    semestre_id = request.args.get('semestre_id')
    
    query = Note.query
    if matiere_id:
        query = query.filter_by(matiere_id=matiere_id)
    if semestre_id:
        query = query.filter_by(semestre_id=semestre_id)

    notes = query.all()
    result = []
    for n in notes:
        result.append({
            'id': n.id,
            'etudiant_matricule': n.etudiant_matricule,
            'etudiant_nom': f"{n.etudiant.nom} {n.etudiant.prenoms}",
            'matiere_id': n.matiere_id,
            'type_evaluation': n.type_evaluation,
            'valeur': n.valeur,
            'semestre_id': n.semestre_id
        })
    return jsonify(result), 200

@notes_bp.route('/', methods=['POST'])
def add_note():
    data = request.json
    if not all(k in data for k in ('etudiant_matricule', 'matiere_id', 'type_evaluation', 'valeur', 'semestre_id')):
        return jsonify({'error': 'Données manquantes'}), 400
    
    valeur = float(data['valeur'])
    if valeur < 0 or valeur > 20:
        return jsonify({'error': 'La note doit être entre 0 et 20'}), 400

    # Vérifier si l'etudiant a déjà cette note pour éviter les doublons (Ex: On ne peut avoir qu'un seul CC par matière)
    existing = Note.query.filter_by(
        etudiant_matricule=data['etudiant_matricule'],
        matiere_id=data['matiere_id'],
        type_evaluation=data['type_evaluation']
    ).first()
    
    if existing:
        # Met à jour la note existante
        existing.valeur = valeur
        existing.semestre_id = data['semestre_id']
        db.session.commit()
        return jsonify({'id': existing.id, 'message': 'Note mise à jour'}), 200

    new_note = Note(
        etudiant_matricule=data['etudiant_matricule'],
        matiere_id=data['matiere_id'],
        type_evaluation=data['type_evaluation'],
        valeur=valeur,
        semestre_id=data['semestre_id']
    )
    db.session.add(new_note)
    db.session.commit()
    return jsonify({'id': new_note.id}), 201

@notes_bp.route('/<int:id>', methods=['PUT'])
def update_note(id):
    note = Note.query.get_or_404(id)
    data = request.json
    if 'valeur' in data: 
        val = float(data['valeur'])
        if val < 0 or val > 20:
            return jsonify({'error': 'Note invalide'}), 400
        note.valeur = val
    if 'type_evaluation' in data: note.type_evaluation = data['type_evaluation']
    db.session.commit()
    return jsonify({'id': note.id}), 200

@notes_bp.route('/<int:id>', methods=['DELETE'])
def delete_note(id):
    note = Note.query.get_or_404(id)
    db.session.delete(note)
    db.session.commit()
    return jsonify({'message': 'Note supprimée'}), 200
