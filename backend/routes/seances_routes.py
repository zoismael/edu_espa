from flask import Blueprint, request, jsonify
from models import Seance, Enseignement
from extensions import db

seances_bp = Blueprint('seances', __name__)

@seances_bp.route('/', methods=['GET'])
def get_seances():
    # Options pour filtrer
    semestre_id = request.args.get('semestre_id')
    
    query = Seance.query
    if semestre_id:
        query = query.join(Enseignement).filter(Enseignement.semestre_id == semestre_id)

    seances = query.all()
    result = []
    for s in seances:
        result.append({
            'id': s.id,
            'enseignement_id': s.enseignement_id,
            'matiere_nom': s.enseignement.matiere.nom,
            'professeur_nom': f"{s.enseignement.enseignant.nom}",
            'jour_semaine': s.jour_semaine,
            'heure_debut': s.heure_debut,
            'heure_fin': s.heure_fin,
            'salle': s.salle,
            'semestre_id': s.enseignement.semestre_id
        })
    return jsonify(result), 200

@seances_bp.route('/', methods=['POST'])
def add_seance():
    data = request.json
    if not all(k in data for k in ('enseignement_id', 'jour_semaine', 'heure_debut', 'heure_fin')):
        return jsonify({'error': 'Données manquantes'}), 400
    
    new_seance = Seance(
        enseignement_id=data['enseignement_id'],
        jour_semaine=data['jour_semaine'],
        heure_debut=data['heure_debut'],
        heure_fin=data['heure_fin'],
        salle=data.get('salle', '')
    )
    db.session.add(new_seance)
    db.session.commit()
    return jsonify({'id': new_seance.id}), 201

@seances_bp.route('/<int:id>', methods=['PUT'])
def update_seance(id):
    seance = Seance.query.get_or_404(id)
    data = request.json
    if 'jour_semaine' in data: seance.jour_semaine = data['jour_semaine']
    if 'heure_debut' in data: seance.heure_debut = data['heure_debut']
    if 'heure_fin' in data: seance.heure_fin = data['heure_fin']
    if 'salle' in data: seance.salle = data['salle']
    db.session.commit()
    return jsonify({'id': seance.id}), 200

@seances_bp.route('/<int:id>', methods=['DELETE'])
def delete_seance(id):
    seance = Seance.query.get_or_404(id)
    db.session.delete(seance)
    db.session.commit()
    return jsonify({'message': 'Séance supprimée'}), 200
