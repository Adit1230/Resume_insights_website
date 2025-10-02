#!/usr/bin/env python
# coding: utf-8

# In[2]:



#Skip to till the next import block if you want to directly load the csv file and uncomment the block above


# In[3]:


import fitz
import pytesseract
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
from rapidfuzz import fuzz
from PIL import Image
import io
import pandas as pd
import numpy as np
import re
import os


# In[4]:


def text_from_img(image_bytes):
  image = Image.open(io.BytesIO(image_bytes))
  text = pytesseract.image_to_string(image, config = r'--psm 4')
  return text.strip()

def text_from_graphics(page, scanned_box):
  drawings = page.get_drawings()
  text = []

  if drawings == []:
    return text

  bboxes = list(zip(*[drawing['rect'] for drawing in drawings]))
  bbox = (min(bboxes[0]), min(bboxes[1]), max(bboxes[2]), max(bboxes[3]))

  area = ( (min(bbox[2], scanned_box[2]) - max(bbox[0], scanned_box[0])) * (min(bbox[3], scanned_box[3]) - max(bbox[1], scanned_box[1])) ) / ((bbox[2] - bbox[0]) * (bbox[3] - bbox[1]))

  if area < 0.25:
    mat = fitz.Matrix(3, 3)  # increase resolution (3x is usually good for OCR)
    clip = fitz.Rect(bbox)
    pix = page.get_pixmap(matrix=mat, clip=clip, alpha=False)
    image = pix.tobytes("png")
    text.append((*bbox, text_from_img(image), 2, 2))

  return text


def read_pdf(filepath):
  doc = fitz.open(filepath)
  text = []
  images = []

  for page in doc:
    page_text = page.get_text("blocks")
    page_dict = page.get_text("dict")

    for image in page.get_images(full = True):
      pixels = fitz.Pixmap(doc, image[0]).tobytes("png")
      img_text = text_from_img(pixels)
      img_bbox = list(page.get_image_rects(image)[0])
      page_text.append((*img_bbox, img_text, 1, 1))

    '''for block in page_dict["blocks"]:
      #print({"number" : block["number"], "type" : block["type"], "bbox" : block["bbox"], "height" : block["height"], "width" : block["width"]})
      if block["type"] == 1:
        img_text = text_from_img(block["image"])
        image_texts.append((*block["bbox"], img_text, 1, 1))'''

    if page_dict['blocks'] == []:
      bbox = [0, 0, 0, 0]
    else:
      bboxes = list(zip(*[block['bbox'] for block in page_dict["blocks"]]))
      bbox = (min(bboxes[0]), min(bboxes[1]), max(bboxes[2]), max(bboxes[3]))

    page_text.extend(text_from_graphics(page, bbox))

    page_text = sorted(page_text, key=lambda x: x[3])
    text.extend(page_text)

  doc.close()

  if text == []:
    return []
  text = list(zip(*text))[4]
  final_text = []
  for block in text:
    final_text.extend([lines.strip() for lines in block.split("\n\n") if lines.strip() != ''])

  return final_text


# In[5]:


def fill_skill(text):
  kw_map=pd.read_csv('skills_kw.csv')
  keywords = []
  for column in kw_map.columns:
      keywords.extend(kw_map[column].tolist())
  keywords=[str(kw) for kw in keywords]

  threshold = 90
  lines = text.split('\n')
  matches = []
  for i, line in enumerate(lines, start=1):
    for kw in keywords:

        score = fuzz.partial_ratio(kw.lower(), line.lower())
        if score >= threshold :
            matches.append(kw)

  key_words=list(set(kw for kw in matches if len(kw)>2 ))
  return ", ".join(key_words)


# In[6]:


def clean_text(text):
  clean_text = re.sub(r'[^A-Za-z0-9\s\.\,\|\(\)%\*/\'":;<>\-\+=_\{\}\[\]]', '', text)
  return clean_text

def convert_to_dataframe(blocks):
  columns = ["Introduction", "Skills", "Academic Achivements", "Projects", "Positions of Responsibilities",
             "Extracurricular Activities", "Professional Experiences"]

  column_kw_map = {"Skills" : ("Skills", "Technical Skills", "Technical Proficiency"), "Academic Achivements" : ("Achivements", "Academics", "Academic Achievements", "Scholastic Achievements"),
                   "Projects" : ("Projects", "Key Projects", "Technical Projects", "Research Projects"), "Positions of Responsibilities" : ("Positions of Responsibilities", "Leadership", "Leadership Roles"),
                   "Extracurricular Activities" : ("Extracurricular Activities", "Extracurriculars", "Sports", "Culturals", "Social Services"),
                   "Professional Experiences" : ("Professional Experiences", "Experiences", "Internships")}

  keywords = []
  for k in column_kw_map.values():
    keywords.extend(k)

  lines = "\n\n".join(blocks).split("\n")
  threshold = 90
  matches = []
  for i, line in enumerate(lines, start=1):
    if line.strip() == '':
      continue

    strict = False
    match_text = re.sub(r'[^A-Za-z\s]', '', line).strip()

    if (len(match_text.split()) <= 5):
      match_text = line
    elif (len(match_text) - match_text.count(' ') < 30):
      match_text = match_text.replace(' ', '')
    else:
      match_text = re.sub(r'[^A-Za-z\s]', '', line).strip()[:35]
      strict = True


    for kw in keywords:
        score = fuzz.partial_ratio(kw.lower(), match_text.lower())
        if score >= threshold:
          if not(strict):
            matches.append({
                'keyword': kw,
                'line_number': i,
                'line_text': line.strip()[:35],
                'match_score': score
            })

          elif score >= 94:
            if (fuzz.partial_ratio(kw.lower(), match_text.split()[0]) > 75 and len(match_text.split()[0]) > 5 or fuzz.partial_ratio(kw.lower(), match_text.split()[1]) > 75 and len(match_text.split()[1]) > 5):
              alignment = fuzz.partial_ratio_alignment(kw.lower(), line[:40].lower())

              if (line[alignment.dest_start : alignment.dest_end].isupper()) or (':' in line[alignment.dest_end: alignment.dest_end + 5]) or ('-' in line[alignment.dest_end: alignment.dest_end + 5]) or ('=' in line[alignment.dest_end: alignment.dest_end + 5]):
                matches.append({
                'keyword': kw,
                'line_number': i,
                'line_text': line.strip()[:35],
                'match_score': score
                })

  line_nos = list(set([match['line_number'] for match in matches]))
  line_nos.sort()
  line_nos.append(len(lines))

  df = pd.DataFrame([[None] * (len(columns) + 1)], columns = columns + ["Field"])

  for col, kws in column_kw_map.items():
    kw_lines = sorted(list(set([match['line_number'] for match in matches if match['keyword'] in kws])))
    kw_to_lines = []

    for line in kw_lines:
      kw_to_lines.append(line_nos[line_nos.index(line) + 1] - 1)

    col_text = ""
    for i in range(len(kw_lines)):
      col_text += "\n".join(lines[kw_lines[i]:kw_to_lines[i]]) + "\n\n"

    df.at[0, col] = clean_text(col_text).strip()

  df.at[0, "Introduction"] = clean_text("\n".join(lines[:line_nos[0] - 1]))

  if df.at[0, "Skills"] == '':
    df.at[0, "Skills"] = fill_skill("\n".join(lines))

  return df

def get_df(filepath):
  blocks = read_pdf(filepath)
  return convert_to_dataframe(blocks)


# In[7]:


def convert_to_comma(text):
  if pd.isnull(text) or text == '':
    return pd.NA
  text = re.sub(r'[/:;*\|\(\)\[\]\{\}\n]+', ', ', text)
  text = re.sub(r',+', ', ', text)
  return text


# In[8]:


def split_projects(text):
  if pd.isnull(text) or text == '':
    return np.nan

  lines = text.split('\n')

  date_keywords = [
    'january', 'february', 'march', 'april', 'may', 'june', 'july',
    'august', 'september', 'october', 'november', 'december',
    'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec',
    'spring', 'summer', 'fall', 'autumn', 'winter'
  ]

  # Match 4-digit years or 2-digit years that must end in ' or ]
  year_pattern = r"(?:19\d{2}|20(?:0\d|1\d|2[0-6])|(?:[8-9]\d|0\d|1\d|2[0-6])(?:['’\]]|\]))"

  # Match optional brackets and whitespace around date keywords or year
  keyword_pattern_str = rf"(?<![a-zA-Z])\[?\s*((?:{'|'.join(date_keywords)})(?:\s?\d{{2}})?|{year_pattern})(?![a-zA-Z])\s*\]?"
  keyword_pattern = re.compile(keyword_pattern_str, re.IGNORECASE)

  looser_year = r"(?:19\d{2}|20(?:0\d|1\d|2[0-6])|(?:[8-9]\d|0\d|1\d|2[0-6])['’\]]?)"
  keyword_and_year_pattern_str = rf"(?<![a-zA-Z0-9])[[(]?\s*({'|'.join(date_keywords)})(?:,\s*|\s+)?{looser_year}\s*[])]?(?![a-zA-Z0-9%])"


  strict_endline_pattern = re.compile(keyword_and_year_pattern_str, re.IGNORECASE)

  # Match at least 5 spaces OR at least 2 tabs, followed by the date pattern
  end_line_pattern = re.compile(
    rf"(?: {'{5,}'}|\t{{2,}})({keyword_pattern_str})",
    re.IGNORECASE
  )

  date_lines = []

  for i, line in enumerate(lines):
    if keyword_pattern.search(line.strip()[:50]):
      date_lines.append(i - 1)
      #print(line.strip()[:50])
    elif end_line_pattern.search(line.strip()[-30:]):
      date_lines.append(i)
      #print(line.strip()[-30:])
    elif strict_endline_pattern.search(line.strip()[-30:]):
      date_lines.append(i)
      #print(line.strip()[-30:])

  date_lines.sort()
  if -1 in date_lines:
    date_lines.remove(-1)
  date_lines.insert(0, 0)
  date_lines.append(len(lines))

  new_lines = []
  for i in range(len(date_lines) - 1):
    new_lines.append("\n".join(lines[date_lines[i]:date_lines[i + 1]]))

  if '' in new_lines:
    new_lines.remove('')
  if '\n' in new_lines:
    new_lines.remove('\n')

  projects = []

  for project in new_lines:
    projects.extend(project.split('\n\n\n'))

  return projects

'''resume_data["Projects"] = resume_data["Projects"].apply(split_projects)
resume_data["Professional Experiences"] = resume_data["Professional Experiences"].apply(split_projects)
resume_data["Positions of Responsibilities"] = resume_data["Positions of Responsibilities"].apply(split_projects)'''


# In[9]:


def combine_text(df, lists = True):
    new_df = df.copy()

    if lists:
        new_df["Projects"] = new_df["Projects"].apply(lambda x: '\n\n'.join(eval(x)) if isinstance(x, str) else x)
        new_df["Professional Experiences"] = new_df["Professional Experiences"].apply(lambda x: '\n\n'.join(eval(x)) if isinstance(x, str) else x)
        new_df["Positions of Responsibilities"] = new_df["Positions of Responsibilities"].apply(lambda x: '\n\n'.join(eval(x)) if isinstance(x, str) else x)

    for col in new_df.columns:
        new_df[col] = new_df[col].fillna('')

    new_df['Text'] = new_df[[c for c in new_df.columns if (c != 'Field' and c != 'label')]].agg('\n\n\n'.join, axis=1)

    return new_df


# In[10]:


def parse_file(resumes_path):
    resume_data = pd.DataFrame(columns = ["Introduction", "Skills", "Academic Achivements", "Projects", "Positions of Responsibilities", "Extracurricular Activities", "Professional Experiences", "Field"])

    '''for resume in os.listdir(resumes_path):
        if (resume[-4:] in ('.pdf', '.txt')):
            df = get_df(resumes_path + "/" + resume)'''

    resume_data = pd.concat([resume_data, get_df(resumes_path)])

    resume_data.reset_index(drop=True, inplace=True)
    resume_data.drop('Field', axis = 1, inplace=True)
    resume_data["Skills"] = resume_data["Skills"].apply(convert_to_comma)
    df = combine_text(resume_data, lists=False)
    df.fillna('', inplace=True)

    return df


# In[11]:


'''
import pandas as pd
df = pd.read_csv("resume_data_augmented_test.csv", index_col = 0)
df.drop(columns=["Field", "label"], inplace=True)
df = df.fillna('')
'''


# In[12]:


import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.metrics import ConfusionMatrixDisplay
from sklearn.metrics import classification_report
from sklearn.metrics import accuracy_score
from sklearn.metrics import confusion_matrix
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import FunctionTransformer
import sklearn
from functools import partial
import matplotlib.pyplot as plt
import joblib


# In[13]:


def create_model(data, inputs, target, vectoriser, classifier, group = None):
    if group:
        df = data[data['Overall_field'] == group]
    else:
        df = data

    # Pipeline: vectorize text, then classify
    model = Pipeline([('vectoriser', vectoriser()), ('classifier', classifier())])

    # Train
    model.fit(df[inputs], df[target])

    return model

class model_template():
    def __init__(self, train_data, vectoriser, classifier):
        self.train_data = train_data
        self.class_labels = []

    def predict_proba(self, data):
        return None

    def predict(self, data):
        probs = self.predict_proba(data)
        final_preds = np.argmax(probs, axis=1)
        return self.class_labels[final_preds]

    def classify_top_k(self, texts, top_k=1):
        final_probs = self.predict_proba(texts)

        # Get top-k class indices per sample
        topk_indices = np.argsort(-final_probs, axis=1)[:, :top_k]  # descending sort

        # Map indices to class labels
        class_labels = self.class_labels
        topk_labels = np.array(class_labels)[topk_indices]  # shape: (n_samples, top_k)

        return topk_labels

    def top_k_accuracy(self, y_true, topk_preds, k=3, class_labels=None):
        y_true = np.array(y_true)
        topk_preds = np.array(topk_preds)[:, :k]

        if class_labels is None:
            class_labels = self.class_labels

        def is_correct(y, preds):
            return y in class_labels and y in preds

        return np.mean([is_correct(y, pred) for y, pred in zip(y_true, topk_preds)])

    def top_k_report(self, test_df):
        y_true = test_df['Field'].copy()
        y_labels = list(self.class_labels)
        y_idx = y_true.apply(lambda x: y_labels.index(x) if x in y_labels else -1).to_numpy()

        probs = np.array(self.predict_proba(test_df))
        valid_mask = y_idx != -1
        true_prob = np.zeros(len(probs))
        true_prob[valid_mask] = probs[np.arange(len(probs))[valid_mask], y_idx[valid_mask]]

        top_prob = np.max(probs, axis=1)
        diff = top_prob - true_prob

        diff_nonzero = diff[true_prob != top_prob]
        if len(diff_nonzero) > 0:
            diff_mean = np.mean(diff_nonzero)
        else:
            diff_mean = 0.0

        print("Avg difference between real and top wrong predictions:", diff_mean)

        sorted_probs = -np.sort(-probs, axis=1)
        avg_probs = np.mean(sorted_probs, axis=0)
        print("Average probability distribution (sorted):", list(avg_probs))

        top_preds = np.argmax(probs, axis=1)
        correct = (top_preds == y_idx)
        accuracy = np.mean(correct[valid_mask]) * (np.sum(valid_mask) / len(y_idx))
        print("Adjusted accuracy (unseen labels treated as incorrect):", np.mean(correct))

class normal_model(model_template):
    def __init__(self, train_data, vectoriser, classifier, inputs = 'Text'):
        self.model = create_model(train_data, inputs, 'Field', vectoriser, classifier, None)
        self.class_labels = self.model.classes_

    def predict(self, texts):
        preds = self.model.predict(texts['Text'])
        return preds

    def predict_proba(self, data):
        return self.model.predict_proba(data['Text'])

class group_wise_model(model_template):
    def __init__(self, train_df, vectoriser, classifier, inputs = 'Text'):
        self.group_model = create_model(train_df, inputs, 'Overall_field', vectoriser, classifier, None)
        self.tech_model = create_model(train_df, inputs, 'Field', vectoriser, classifier, 'Tech')
        self.noncore_model = create_model(train_df, inputs, 'Field', vectoriser, classifier, 'Non-core')
        self.class_labels = sorted(set(self.tech_model.classes_).union(self.noncore_model.classes_).union(self.group_model.classes_)- {'Tech', 'Non-core'})  # remove groups that aren’t actual fields


    def predict(self, texts):
        texts = texts.copy()  # Make a copy to avoid modifying the original

        # Step 1: Predict group (e.g., Tech, Non-core)
        texts['Group'] = self.group_model.predict(texts['Text'])

        # Step 2: Start by setting Field = Group (for classes like "Core" or others not needing deeper classification)
        texts['Field'] = texts['Group']

        # Step 3: For 'Tech' group, apply tech_model
        is_tech = texts['Group'] == 'Tech'
        texts.loc[is_tech, 'Field'] = self.tech_model.predict(texts.loc[is_tech, 'Text'])

        # Step 4: For 'Non-core' group, apply noncore_model
        is_noncore = texts['Group'] == 'Non-core'
        texts.loc[is_noncore, 'Field'] = self.noncore_model.predict(texts.loc[is_noncore, 'Text'])

        return texts['Field']

    def predict_proba(self, texts):
        texts = texts.copy()
        group_proba = self.group_model.predict_proba(texts['Text'])

        # Ensure group_proba is a DataFrame with class names as columns
        if not isinstance(group_proba, pd.DataFrame):
            group_proba = pd.DataFrame(group_proba, columns=self.group_model.classes_, index=texts.index)

        # Container for final field probabilities per text
        combined_proba = {label: pd.Series(0.0, index=texts.index) for label in self.class_labels}

        # Loop through each group (e.g., 'Tech', 'Non-core', 'Core', etc.)
        for group in group_proba.columns:
            group_probs = group_proba[group]  # Series: P(group | text)

            # Only consider samples with non-zero probability for this group
            active_idx = group_probs[group_probs > 0].index
            if len(active_idx) == 0:
                continue

            group_texts = texts.loc[active_idx, 'Text']
            prob_weights = group_probs.loc[active_idx]

            # Decide which sub-model to use (or fallback)
            if group == 'Tech':
                model = self.tech_model
            elif group == 'Non-core':
                model = self.noncore_model
            else:
                model = None

            if model is not None:
                # Sub-model predicts field probabilities for this group
                field_proba = model.predict_proba(group_texts)
                if not isinstance(field_proba, pd.DataFrame):
                    field_proba = pd.DataFrame(field_proba, columns=model.classes_, index=active_idx)
            else:
                # Fallback: group name is the final field label
                field_proba = pd.DataFrame(
                    np.ones((len(active_idx), 1)),
                    columns=[group],
                    index=active_idx
                )

            # Multiply field probabilities by group probability
            weighted_field_proba = field_proba.multiply(prob_weights, axis=0)

            # Accumulate results into combined_proba
            for field in weighted_field_proba.columns:
                if field in combined_proba:
                    combined_proba[field].loc[active_idx] += weighted_field_proba[field]
                else:
                    # New class seen only at runtime (rare), add dynamically
                    combined_proba[field] = pd.Series(0.0, index=texts.index)
                    combined_proba[field].loc[active_idx] = weighted_field_proba[field]

        # Convert dict to DataFrame and ensure consistent order and presence
        final_proba = pd.DataFrame(combined_proba).fillna(0)
        for col in self.class_labels:
            if col not in final_proba:
                final_proba[col] = 0.0
        final_proba = final_proba[self.class_labels]  # consistent column order

        return final_proba

class col_wise_model(model_template):
    def __init__(self, train_df, test_df, vectoriser, classifier, columns = ['Introduction', 'Skills', 'Academic Achivements', 'Projects', 'Positions of Responsibilities', 'Extracurricular Activities', 'Professional Experiences', 'Text']):
        self.models = dict()
        self.accuracies = {}

        for column in columns:
            self.models[column] = create_model(train_df, column, 'Field', vectoriser, classifier, None)
            acc = self.models[column].score(test_df[column], test_df['Field'])
            print(column, ':', acc)
            self.accuracies[column] = acc

        self.class_labels = self.models[next(iter(self.models))].classes_

    @classmethod
    def acc_weight(cls, acc):
        return acc**4

    def predict(self, texts):
        probs = []
        weights = []

        for column, model in self.models.items():
            probs.append(model.predict_proba(texts[column]))
            weights.append(self.acc_weight(self.accuracies[column]))

        weights = np.array(weights)
        weights /= np.sum(weights)

        probs = np.array(probs)
        final_probs = np.average(probs, axis=0, weights= weights)

        final_preds = np.argmax(final_probs, axis=1)

        class_labels = self.models[next(iter(self.models))].classes_
        return class_labels[final_preds]

    def predict_proba(self, texts):
        probs = []
        weights = []

        for column, model in self.models.items():
            probs.append(model.predict_proba(texts[column]))
            weights.append(self.acc_weight(self.accuracies[column]))

        weights = np.array(weights)
        weights /= np.sum(weights)

        probs = np.array(probs)
        final_probs = np.average(probs, axis=0, weights= weights)

        return final_probs


# In[14]:


def report(model, test_df, top_k = 3):
    predictions = model.predict(test_df)
    y_test = test_df['Field']
    print("Accuracy :", accuracy_score(y_test, predictions))

    topk_preds = model.classify_top_k(test_df, top_k)
    topk_acc = model.top_k_accuracy(y_test, topk_preds)
    print(f"Top {top_k} accuracy :", topk_acc)
    print()
    model.top_k_report(test_df)
    print()

    print(classification_report(y_test, predictions))#, target_names= model.class_labels))

    cm = ConfusionMatrixDisplay(confusion_matrix=confusion_matrix(y_test, predictions))
    cm.plot(cmap=plt.cm.Blues)
    plt.title("Confusion Matrix")
    plt.show()


# In[15]:


def classify_resumes(resume_data, model_path, k = 3):
    model = joblib.load(model_path)

    topk = model.classify_top_k(resume_data, k)
    probs = model.predict_proba(resume_data)
    probs = -np.sort(-probs)

    for i in range(k):
        resume_data['Field' + str(i + 1)] = list(zip(topk[:, i], probs[:, i]))

    return resume_data


# In[16]:


from google import genai
import pathlib
from pydantic import BaseModel
import json


# In[ ]:


class project_suggestions(BaseModel):
    project_title : str
    suggestions : str

class whitespace_suggestions(BaseModel):
    pointer : str
    alternate_wording : str

class suggestions_format(BaseModel):
    font_size : int
    characters_per_line : int
    pointerwise_whitespace_suggestions : list[whitespace_suggestions]
    projects_followup : list[project_suggestions]


def get_ai_suggestions(filepath):
    # The client gets the API key from the environment variable `GEMINI_API_KEY
    client = genai.Client()

    file = pathlib.Path(filepath)
    prompt = """This is the resume of a second or third year IIT Bombay student who is applying for internships. Give me some suggestions on how to improve this resume.
    Give me some suggestions on how I can reduce the amount of whitespaces in the resume. Check for pointers in the resume which are having too much whitespace, and give an alternate wording of the pointer which fits the width of the page better.
    Check the font size of the text and the width of the page and calculate how many characters should be in a line to match the width of the line. Give a good estimate of both. You usually tend to underestimate the number of characters in the line.
    Then, give an alternative wording of the pointer with just less than the number of characters you calculated. If a pointer is correctly fitting the width of the page, no need to give any suggestion for it. Also make the point more impactful for the resume.
    Remember, we need less whitespace not less number of words. To do this, you can lengthen points until they reach the end of the line or shorten multi-line points such that they only reach the end of the previous line.
    Finally, for each project in the resume, give me 2 short ideas of 3 lines each on how I can follow up with the project and do some more work on the project to make it better.
    Do not tell the user to use a two column format or change the overall details at the top. Those are part of the standard format.
    """

    response = client.models.generate_content(
        model = "gemini-2.5-flash-lite",
        contents = [genai.types.Part.from_bytes(data = file.read_bytes(), mime_type = 'application/pdf'), prompt],
        config = genai.types.GenerateContentConfig( 
            thinking_config = genai.types.ThinkingConfig(thinking_budget=0),
            response_mime_type = "application/json",
            response_schema = suggestions_format
        ),
    )

    return response


# In[18]:


def run_model(file_path, model_path = "SVC_model_col_final.pkl"):
    resume_data = parse_file(file_path)
    results = classify_resumes(resume_data, model_path, k = 3)
    ai_suggestions = get_ai_suggestions(file_path)
    ai_suggestions = json.loads(ai_suggestions.text)
    
    output = ai_suggestions
    for i in range(1, 4):
    	output["Top " + str(i) + " Classification"] = resume_data.at[0, "Field" + str(i)]
  
    return output


# In[31]:


# In[ ]:




