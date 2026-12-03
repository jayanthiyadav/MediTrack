
from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from database import initialize_database
from routes.auth import auth_bp
from routes.medicine import medicine_bp
app = Flask(__name__)
app.config.from_object(Config)
if not app.config["SECRET_KEY"]:
    raise RuntimeError("SECRET_KEY environment variable is required")

CORS(app)

initialize_database()

app.register_blueprint(auth_bp)
app.register_blueprint(medicine_bp)

@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to MediTrack Backend!",
        "status": "Running successfully"
    })


@app.route("/api/health")
def health():
    return jsonify({
        "application": "MediTrack",
        "backend": "Connected",
        "database": "SQLite"
    })


if __name__ == "__main__":
    app.run(debug=True, port=5000)
