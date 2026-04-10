from flask import Blueprint, request, jsonify
from models import Enseignant
from extensions import db

enseignants_bp = Blueprint('enseignants', __name__)

@enseignants_bp.route('/', methods=['GET'])
def get_enseignants():
    enseignants = Enseignant.query.all()
    return jsonify([{
        'matricule': e.matricule, 
        'nom': e.nom, 
        'prenoms': e.prenoms
    } for e in enseignants]), 200

@enseignants_bp.route('/', methods=['POST'])
def add_enseignant():
    data = request.json
    if not data or not 'matricule' in data or not 'nom' in data:
        return jsonify({'error': 'matricule et nom sont requis'}), 400
    
    if Enseignant.query.get(data['matricule']):
        return jsonify({'error': 'Ce matricule existe déjà'}), 409

    new_prof = Enseignant(
        matricule=data['matricule'],
        nom=data['nom'],
        prenoms=data.get('prenoms', '')
    )
    db.session.add(new_prof)
    db.session.commit()
    return jsonify({'matricule': new_prof.matricule}), 201

@enseignants_bp.route('/<string:matricule>', methods=['PUT'])
def update_enseignant(matricule):
    prof = Enseignant.query.get_or_404(matricule)
    data = request.json
    if 'nom' in data: prof.nom = data['nom']
    if 'prenoms' in data: prof.prenoms = data['prenoms']
        
    db.session.commit()
    return jsonify({'matricule': prof.matricule}), 200

@enseignants_bp.route('/<string:matricule>', methods=['DELETE'])
def delete_enseignant(matricule):
    prof = Enseignant.query.get_or_404(matricule)
    # Important : S'il y a des enseignements rattachés, il faudrait gérer le cascage (delete cascade).
    db.session.delete(prof)
    db.session.commit()
    return jsonify({'message': 'Enseignant supprimé'}), 200
