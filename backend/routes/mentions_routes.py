from flask import Blueprint, request, jsonify
from models import Mention
from extensions import db

mentions_bp = Blueprint('mentions', __name__)

@mentions_bp.route('/', methods=['GET'])
def get_mentions():
    mentions = Mention.query.all()
    return jsonify([{'id': m.id, 'nom': m.nom, 'parcours': m.parcours} for m in mentions]), 200

@mentions_bp.route('/', methods=['POST'])
def add_mention():
    data = request.json
    if not data or not 'nom' in data or not 'parcours' in data:
        return jsonify({'error': 'Les champs nom et parcours sont requis'}), 400
    
    new_mention = Mention(nom=data['nom'], parcours=data['parcours'])
    db.session.add(new_mention)
    db.session.commit()
    
    return jsonify({'id': new_mention.id, 'nom': new_mention.nom, 'parcours': new_mention.parcours}), 201

@mentions_bp.route('/<int:id>', methods=['PUT'])
def update_mention(id):
    mention = Mention.query.get_or_404(id)
    data = request.json
    if 'nom' in data:
        mention.nom = data['nom']
    if 'parcours' in data:
        mention.parcours = data['parcours']
        
    db.session.commit()
    return jsonify({'id': mention.id, 'nom': mention.nom, 'parcours': mention.parcours}), 200

@mentions_bp.route('/<int:id>', methods=['DELETE'])
def delete_mention(id):
    mention = Mention.query.get_or_404(id)
    db.session.delete(mention)
    db.session.commit()
    return jsonify({'message': 'Mention supprimée'}), 200
