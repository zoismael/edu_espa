from flask import Blueprint, request, jsonify
from models import Inscription, Etudiant, Semestre
from extensions import db
from datetime import datetime

inscriptions_bp = Blueprint('inscriptions', __name__)

@inscriptions_bp.route('/', methods=['GET'])
def get_inscriptions():
    inscriptions = Inscription.query.all()
    result = []
    for i in inscriptions:
        result.append({
            'id': i.id,
            'etudiant_matricule': i.etudiant_matricule,
            'etudiant_nom': f"{i.etudiant.nom} {i.etudiant.prenoms}",
            'annee_universitaire': i.annee_universitaire,
            'semestre_id': i.semestre_id,
            'semestre_nom': i.semestre.nom,
            'frais_payes': i.frais_payes,
            'date_inscription': i.date_inscription.isoformat() if i.date_inscription else None
        })
    return jsonify(result), 200

@inscriptions_bp.route('/', methods=['POST'])
def add_inscription():
    data = request.json
    if not all(k in data for k in ('etudiant_matricule', 'annee_universitaire', 'semestre_id')):
        return jsonify({'error': 'Données manquantes'}), 400
    
    new_insc = Inscription(
        etudiant_matricule=data['etudiant_matricule'],
        annee_universitaire=data['annee_universitaire'],
        semestre_id=data['semestre_id'],
        frais_payes=data.get('frais_payes', False)
    )
    db.session.add(new_insc)
    db.session.commit()
    return jsonify({'id': new_insc.id}), 201

@inscriptions_bp.route('/<int:id>', methods=['PUT'])
def update_inscription(id):
    insc = Inscription.query.get_or_404(id)
    data = request.json
    if 'annee_universitaire' in data: insc.annee_universitaire = data['annee_universitaire']
    if 'semestre_id' in data: insc.semestre_id = data['semestre_id']
    if 'frais_payes' in data: insc.frais_payes = data['frais_payes']
    db.session.commit()
    return jsonify({'id': insc.id}), 200

@inscriptions_bp.route('/<int:id>', methods=['DELETE'])
def delete_inscription(id):
    insc = Inscription.query.get_or_404(id)
    db.session.delete(insc)
    db.session.commit()
    return jsonify({'message': 'Inscription supprimée'}), 200
