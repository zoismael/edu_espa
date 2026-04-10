from flask import Blueprint, request, jsonify
from models import Semestre
from extensions import db

semestres_bp = Blueprint('semestres', __name__)

@semestres_bp.route('/', methods=['GET'])
def get_semestres():
    semestres = Semestre.query.all()
    return jsonify([{'id': s.id, 'nom': s.nom} for s in semestres]), 200

@semestres_bp.route('/', methods=['POST'])
def add_semestre():
    data = request.json
    if not data or not 'nom' in data:
        return jsonify({'error': 'Le champ nom est requis'}), 400
    
    new_semestre = Semestre(nom=data['nom'])
    db.session.add(new_semestre)
    db.session.commit()
    
    return jsonify({'id': new_semestre.id, 'nom': new_semestre.nom}), 201

@semestres_bp.route('/<int:id>', methods=['PUT'])
def update_semestre(id):
    semestre = Semestre.query.get_or_404(id)
    data = request.json
    if 'nom' in data:
        semestre.nom = data['nom']
    
    db.session.commit()
    return jsonify({'id': semestre.id, 'nom': semestre.nom}), 200

@semestres_bp.route('/<int:id>', methods=['DELETE'])
def delete_semestre(id):
    semestre = Semestre.query.get_or_404(id)
    db.session.delete(semestre)
    db.session.commit()
    return jsonify({'message': 'Semestre supprimé'}), 200
