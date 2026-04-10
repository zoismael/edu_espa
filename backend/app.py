from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
import os
from dotenv import load_dotenv

from extensions import db
import models

# Charger les variables d'environnement
load_dotenv()

app = Flask(__name__)
# Autoriser les requêtes cross-origin depuis le frontend React
CORS(app)

# Configuration de la base de données PostgreSQL
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'postgresql+psycopg://postgres:zopan_da@localhost:5432/edu_espa')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialiser SQLAlchemy
db.init_app(app)

# Create tables if they don't exist
with app.app_context():
    db.create_all()

from routes.semestres_routes import semestres_bp
from routes.mentions_routes import mentions_bp
from routes.etudiants_routes import etudiants_bp
from routes.enseignants_routes import enseignants_bp
from routes.matieres_routes import matieres_bp
from routes.inscriptions_routes import inscriptions_bp
from routes.notes_routes import notes_bp
from routes.seances_routes import seances_bp

app.register_blueprint(semestres_bp, url_prefix='/api/semestres')
app.register_blueprint(mentions_bp, url_prefix='/api/mentions')
app.register_blueprint(etudiants_bp, url_prefix='/api/etudiants')
app.register_blueprint(enseignants_bp, url_prefix='/api/enseignants')
app.register_blueprint(matieres_bp, url_prefix='/api/matieres')
app.register_blueprint(inscriptions_bp, url_prefix='/api/inscriptions')
app.register_blueprint(notes_bp, url_prefix='/api/notes')
app.register_blueprint(seances_bp, url_prefix='/api/seances')

# Route de test
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "success",
        "message": "Backend Flask connecté et fonctionnel !"
    }), 200

if __name__ == '__main__':
    # Le serveur tournera sur le port 5000
    app.run(debug=True, port=5000)
