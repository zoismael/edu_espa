from flask import Blueprint, request, jsonify
from models import Matiere
from extensions import db

matieres_bp = Blueprint('matieres', __name__)

@matieres_bp.route('/', methods=['GET'])
def get_matieres():
    matieres = Matiere.query.all()
    return jsonify([{
        'id': m.id, 
        'code': m.code, 
        'nom': m.nom
    } for m in matieres]), 200

@matieres_bp.route('/', methods=['POST'])
def add_matiere():
    data = request.json
    if not data or not 'code' in data or not 'nom' in data:
        return jsonify({'error': 'code et nom sont requis'}), 400
    
    if Matiere.query.filter_by(code=data['code']).first():
        return jsonify({'error': 'Ce code existe déjà'}), 409

    new_matiere = Matiere(code=data['code'], nom=data['nom'])
    db.session.add(new_matiere)
    db.session.commit()
    return jsonify({'id': new_matiere.id}), 201

@matieres_bp.route('/<int:id>', methods=['PUT'])
def update_matiere(id):
    matiere = Matiere.query.get_or_404(id)
    data = request.json
    if 'code' in data: matiere.code = data['code']
    if 'nom' in data: matiere.nom = data['nom']
        
    db.session.commit()
    return jsonify({'id': matiere.id}), 200

@matieres_bp.route('/<int:id>', methods=['DELETE'])
def delete_matiere(id):
    matiere = Matiere.query.get_or_404(id)
    db.session.delete(matiere)
    db.session.commit()
    return jsonify({'message': 'Matière supprimée'}), 200
