# 🤖 FAQ Chatbot

<p align="center">

An AI-powered FAQ chatbot that uses Natural Language Processing (NLP) to understand user queries and retrieve the most relevant answers using TF-IDF Vectorization and Cosine Similarity.

</p>

<p align="center">

<img src="https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white"/>
<img src="https://img.shields.io/badge/Flask-Backend-black?style=for-the-badge&logo=flask"/>
<img src="https://img.shields.io/badge/NLP-NLTK-green?style=for-the-badge"/>
<img src="https://img.shields.io/badge/ML-TF--IDF-orange?style=for-the-badge&logo=scikitlearn"/>
<img src="https://img.shields.io/badge/Similarity-Cosine%20Similarity-purple?style=for-the-badge"/>

</p>

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Artificial Intelligence Concepts](#-artificial-intelligence-concepts)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [Future Enhancements](#-future-enhancements)
- [Author](#-author)
- [License](#-license)

---

## 📌 Overview

FAQ Chatbot is an intelligent question-answering system designed to provide accurate responses by matching user queries with a structured FAQ knowledge base.

The chatbot applies Natural Language Processing techniques to clean and analyze text, converts questions into numerical representations using TF-IDF, and identifies the most relevant answer through Cosine Similarity scoring.

The application supports:

- 🌐 Flask-based web interface
- 💻 Interactive command-line interface


---

## ✨ Key Features

- NLP-based question understanding
- Text preprocessing pipeline
- Tokenization and stop-word removal
- WordNet lemmatization
- TF-IDF vectorization with unigrams and bigrams
- Cosine similarity-based matching
- Configurable confidence threshold
- Related question suggestions
- Dynamic FAQ addition
- Automatic model retraining
- FAQ dataset auto-refresh
- Query performance statistics


---

## 🧠 Artificial Intelligence Concepts

This project demonstrates practical implementation of:

- Natural Language Processing (NLP)
- Text preprocessing
- Feature extraction
- TF-IDF Vectorization
- Information Retrieval
- Similarity-based Classification
- Knowledge Base Question Answering


---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Programming Language | Python |
| Backend Framework | Flask |
| NLP Processing | NLTK |
| Machine Learning | Scikit-learn |
| Vectorization | TF-IDF |
| Matching Algorithm | Cosine Similarity |
| Data Storage | JSON |
| Frontend | HTML, CSS, JavaScript |


---

## 🏗️ System Architecture

```
User Query
     |
     ↓
Text Preprocessing
     |
     ↓
Tokenization & Lemmatization
     |
     ↓
TF-IDF Feature Extraction
     |
     ↓
Cosine Similarity Matching
     |
     ↓
Most Relevant FAQ Response
```


---

## 📂 Project Structure

```
CodeAlpha_FAQ_Chatbot
│
├── app.py                  # Flask web server and REST API
├── cli_app.py              # Command-line chatbot interface
├── nlp_engine.py           # NLP processing and matching engine
├── faq_data.json           # FAQ knowledge base
├── requirements.txt        # Project dependencies
│
├── templates/
│   └── index.html          # Web interface
│
└── static/
    ├── css/
    │   └── styles.css
    │
    └── js/
        └── main.js
```


---

## ⚙️ Installation & Setup

### Clone Repository

```bash
git clone https://github.com/FaizaSoOmro256/CodeAlpha_FAQ_Chatbot.git
```

### Navigate to Project Directory

```bash
cd CodeAlpha_FAQ_Chatbot
```

### Install Dependencies

```bash
pip install -r requirements.txt
```


NLTK resources are automatically downloaded when required:

- punkt
- punkt_tab
- stopwords
- wordnet


---

## 🚀 Running the Application


### Web Application

Start Flask server:

```bash
python app.py
```

Access the application:

```
http://127.0.0.1:5000
```


### Command Line Interface

Run:

```bash
python cli_app.py
```


Available commands:

```
stats  → Display chatbot statistics

list   → Show available FAQs

add    → Add a new FAQ entry

exit   → Close application
```


---

## 🔌 API Documentation

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Load chatbot interface |
| POST | `/api/chat` | Submit user query |
| GET | `/api/faqs` | Retrieve FAQ list |
| POST | `/api/faqs/add` | Add new FAQ |
| GET | `/api/stats` | Retrieve usage statistics |


Example Request:

```json
{
    "query": "How can I reset my password?"
}
```


---

## 🔮 Future Enhancements

- Transformer-based semantic search
- Large Language Model integration
- Voice-based interaction
- Multi-language support
- Database-backed FAQ management
- User authentication system
- Analytics dashboard


---

## 🙏 Acknowledgements

- Developed as part of the **CodeAlpha Artificial Intelligence Internship Program**.
- Thanks to **CodeAlpha** for providing hands-on project opportunities and practical exposure to AI, Machine Learning, and Natural Language Processing concepts.
- Inspired by the open-source community and the continuous advancement of AI technologies.

Special thanks to the developers and maintainers of:
- [NLTK](https://www.nltk.org/) for NLP processing tools.
- [Scikit-learn](https://scikit-learn.org/) for machine learning algorithms.
- [Flask](https://flask.palletsprojects.com/) for web application development.

---

## 👩‍💻 Author

**Faiza Soomro**

Python Developer | AI & Machine Learning Enthusiast

GitHub:
https://github.com/FaizaSoOmro256

LinkedIn:
https://www.linkedin.com/in/faiza-shafi-muhammad-a1a92325b/


---

## 📄 License

This project is licensed under the MIT License.
