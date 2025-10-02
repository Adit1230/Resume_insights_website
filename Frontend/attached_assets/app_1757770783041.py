from flask import Flask, render_template, request
import os
import pandas as pd
from deployment_code import run_model
from deployment_code import col_wise_model

app = Flask(__name__)

UPLOAD_FOLDER = "uploads"
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER


@app.route("/", methods=["GET", "POST"])
def index():
    if request.method == "POST":
        
        if 'resume' not in request.files or request.files['resume'].filename == '':
            return "Error: No file selected. Please go back and upload a file."
        
        file = request.files["resume"]
        filepath = os.path.join(app.config["UPLOAD_FOLDER"], file.filename)
        file.save(filepath)

        # The run_model function returns a single, combined dictionary
        output_data = run_model(filepath, model_path="SVC_model_col_final.pkl")
        
        # Send the processed data to the final.html template
        return render_template("final.html", 
                               results=output_data)
                               
    return render_template("initial.html")


if __name__ == "__main__":
    app.run(debug=True)

