import psycopg

def create_db():
    print("Connexion au serveur Postgres (base par défaut)...")
    try:
        # On se connecte à la base de données principale 'postgres' avec autocommit=True
        conn = psycopg.connect("postgresql://postgres:zopan_da@localhost:5432/postgres", autocommit=True)
        cur = conn.cursor()
        
        # Création de la base edu_espa
        print("Création de la base de données 'edu_espa'...")
        cur.execute("CREATE DATABASE edu_espa")
        print("✅ Base de données créée avec succès !")
        
        cur.close()
        conn.close()
    except Exception as e:
        if "already exists" in str(e):
            print("La base de données existe déjà.")
        else:
            print(f"Erreur : {e}")

if __name__ == '__main__':
    create_db()
