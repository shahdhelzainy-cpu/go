import os
import secrets
from pathlib import Path

from flask import Flask, abort, send_from_directory

from database import initialize_database
from routes import api as api_routes


PROJECT_FOLDER = Path(__file__).resolve().parent.parent

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get(
    "HIREFLOW_SECRET_KEY",
    secrets.token_hex(32),
)
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

app.register_blueprint(api_routes)
initialize_database()


@app.get("/")
def home():
    return send_from_directory(PROJECT_FOLDER, "index.html")


@app.get("/<path:filename>")
def website_files(filename):
    # ملفات backend وقاعدة البيانات تظل غير متاحة من المتصفح.
    if filename == "backend" or filename.startswith("backend/"):
        abort(404)

    return send_from_directory(PROJECT_FOLDER, filename)


if __name__ == "__main__":
    app.run(debug=True)