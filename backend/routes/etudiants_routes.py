from flask import Blueprint, request, jsonify
from models import Etudiant, Semestre, Mention
from extensions import db

etudiants_bp = Blueprint('etudiants', __name__)

@etudiants_bp.route('/', methods=['GET'])
def get_etudiants():
    # Options pour le chargement des relations: on renvoie aussi le semestre et la mention
    etudiants = Etudiant.query.all()
    result = []
    for e in etudiants:
        result.append({
            'matricule': e.matricule,
            'nom': e.nom,
            'prenoms': e.prenoms,
            'semestre_id': e.semestre_id,
            'semestre_nom': e.semestre.nom if e.semestre else None,
            'mention_id': e.mention_id,
            'mention_nom': e.mention.nom if e.mention else None,
            'parcours': e.mention.parcours if e.mention else None
        })
    return jsonify(result), 200

@etudiants_bp.route('/', methods=['POST'])
def add_etudiant():
    data = request.json
    if not all(k in data for k in ('matricule', 'nom', 'semestre_id', 'mention_id')):
        return jsonify({'error': 'matricule, nom, semestre_id, mention_id sont requis'}), 400
    
    # Vérifier l'existence
    if Etudiant.query.get(data['matricule']):
        return jsonify({'error': 'Ce matricule existe déjà'}), 409

    new_etudiant = Etudiant(
        matricule=data['matricule'],
        nom=data['nom'],
        prenoms=data.get('prenoms', ''),
        semestre_id=data['semestre_id'],
        mention_id=data['mention_id']
    )
    db.session.add(new_etudiant)
    db.session.commit()
    return jsonify({'matricule': new_etudiant.matricule}), 201

@etudiants_bp.route('/<string:matricule>', methods=['PUT'])
def update_etudiant(matricule):
    etudiant = Etudiant.query.get_or_404(matricule)
    data = request.json
    
    if 'nom' in data: etudiant.nom = data['nom']
    if 'prenoms' in data: etudiant.prenoms = data['prenoms']
    if 'semestre_id' in data: etudiant.semestre_id = data['semestre_id']
    if 'mention_id' in data: etudiant.mention_id = data['mention_id']
        
    db.session.commit()
    return jsonify({'matricule': etudiant.matricule}), 200

@etudiants_bp.route('/<string:matricule>', methods=['DELETE'])
def delete_etudiant(matricule):
    etudiant = Etudiant.query.get_or_404(matricule)
    db.session.delete(etudiant)
    db.session.commit()
    return jsonify({'message': 'Étudiant supprimé'}), 200
