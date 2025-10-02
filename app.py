from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import pandas as pd
from deployment_code import run_model
from deployment_code import col_wise_model

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = "uploads"
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER


@app.route("/analyze", methods=["POST"])
def index():
    if 'resume' not in request.files or request.files['resume'].filename == '':
        return "Error: No file selected. Please go back and upload a file."
    
    file = request.files["resume"]
    filepath = os.path.join(app.config["UPLOAD_FOLDER"], file.filename)
    file.save(filepath)

    # The run_model function returns a single, combined dictionary
    output_data = run_model(filepath, model_path="SVC_model_col_final.pkl")
    
    return jsonify(output_data)
                               

if __name__ == "__main__":
    app.run(debug=True)
