import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
from werkzeug.utils import secure_filename

from deployment_code import run_model
from deployment_code import col_wise_model

app = Flask(__name__, static_folder="../Frontend/dist/assets")
CORS(app)

UPLOAD_FOLDER = "uploads"
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

@app.route("/")
def serve_react_app():
    return send_from_directory("../Frontend/dist", "index.html")

@app.route("/<path:path>")
def serve_static(path):
    return send_from_directory("../Frontend/dist", path)

@app.route("/api/predict", methods=['POST'])
def predict():
    if "resume" not in request.files:
        return jsonify({"error": "No file part"}), 400
    file = request.files["resume"]
    if file.filename == "":
        return jsonify({"error": "No selected file"}), 400
    if file:
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        file.save(filepath)

        analysis_result = run_model(filepath, model_path="SVC_model_col_final.pkl")
        return jsonify(analysis_result)

if __name__ == "__main__":
    app.run(debug=True)
