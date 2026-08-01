import os
import json
import re
import string
import numpy as np
from typing import Dict, List, Any, Tuple

import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer, PorterStemmer

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Ensure required NLTK resources are available safely
def _ensure_nltk_resources():
    resources = [
        ('tokenizers/punkt', 'punkt'),
        ('tokenizers/punkt_tab', 'punkt_tab'),
        ('corpora/stopwords', 'stopwords'),
        ('corpora/wordnet', 'wordnet')
    ]
    for path, name in resources:
        try:
            nltk.data.find(path)
        except LookupError:
            try:
                nltk.download(name, quiet=True)
            except Exception as e:
                print(f"Warning: could not download NLTK resource {name}: {e}")

_ensure_nltk_resources()


class NLPEngine:
    """
    NLP Engine for FAQ Matching using NLTK Preprocessing, TF-IDF Vectorization,
    and Cosine Similarity Scoring.
    """
    def __init__(self, data_path: str = "faq_data.json"):
        self.data_path = data_path
        self.lemmatizer = WordNetLemmatizer()
        self.stemmer = PorterStemmer()
        
        try:
            self.stop_words = set(stopwords.words('english'))
        except Exception:
            self.stop_words = set(["a", "an", "the", "in", "on", "at", "to", "for", "of", "with", "is", "are", "was", "were", "it", "this", "that"])

        self.faqs: List[Dict[str, Any]] = []
        self.vectorizer: TfidfVectorizer = None
        self.tfidf_matrix = None
        self.processed_corpus: List[str] = []
        self._last_mtime = 0

        self.load_data()
        self.train_model()

    def reload_if_needed(self):
        """Checks if faq_data.json was modified on disk and reloads/retrains automatically."""
        if os.path.exists(self.data_path):
            current_mtime = os.path.getmtime(self.data_path)
            if current_mtime > self._last_mtime:
                self.load_data()
                self.train_model()

    def preprocess_text(self, text: str) -> str:
        """
        NLP Preprocessing Pipeline:
        1. Lowercasing
        2. Removing punctuation & special chars
        3. Tokenization using NLTK
        4. Stop-words removal
        5. Lemmatization using WordNet Lemmatizer
        """
        if not text:
            return ""

        # 1. Lowercase & clean special characters
        text = text.lower()
        text = re.sub(r'[^a-zA-Z0-9\s]', ' ', text)

        # 2. Tokenize
        try:
            tokens = word_tokenize(text)
        except Exception:
            tokens = text.split()

        # 3. Clean, filter stopwords, and lemmatize
        cleaned_tokens = []
        for token in tokens:
            token = token.strip(string.punctuation)
            if token and token not in self.stop_words and len(token) > 1:
                # Lemmatize noun and verb forms
                lemma = self.lemmatizer.lemmatize(token, pos='v')
                lemma = self.lemmatizer.lemmatize(lemma, pos='n')
                cleaned_tokens.append(lemma)

        return " ".join(cleaned_tokens)

    def load_data(self):
        """Loads FAQs from the JSON file."""
        if os.path.exists(self.data_path):
            self._last_mtime = os.path.getmtime(self.data_path)
            with open(self.data_path, "r", encoding="utf-8") as f:
                self.faqs = json.load(f)
        else:
            self.faqs = []

    def save_data(self):
        """Saves current FAQs back to the JSON file."""
        with open(self.data_path, "w", encoding="utf-8") as f:
            json.dump(self.faqs, f, indent=2)

    def train_model(self):
        """
        Preprocesses corpus (Question + Tags) and builds the TF-IDF Vector matrix.
        """
        if not self.faqs:
            self.tfidf_matrix = None
            return

        self.processed_corpus = []
        for faq in self.faqs:
            # Combine question text with tags for richer semantic context
            tags_text = " ".join(faq.get("tags", []))
            combined_text = f"{faq['question']} {tags_text} {faq.get('category', '')}"
            processed = self.preprocess_text(combined_text)
            self.processed_corpus.append(processed)

        # TF-IDF Vectorizer with ngram_range (1, 2) for unigram and bigram matching
        self.vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            sublinear_tf=True
        )
        self.tfidf_matrix = self.vectorizer.fit_transform(self.processed_corpus)

    def find_best_match(self, user_query: str, threshold: float = 0.15) -> Dict[str, Any]:
        """
        Matches user query against FAQ database using Cosine Similarity.
        Returns result dict with answer, confidence score, category, and suggestions.
        """
        self.reload_if_needed()
        if not self.faqs or self.tfidf_matrix is None:
            return {
                "matched": False,
                "confidence": 0.0,
                "answer": "No FAQs available in database.",
                "category": None,
                "faq": None,
                "suggestions": []
            }

        # Preprocess query
        processed_query = self.preprocess_text(user_query)

        if not processed_query.strip():
            return {
                "matched": False,
                "confidence": 0.0,
                "answer": "Please ask a specific question so I can help you!",
                "category": None,
                "faq": None,
                "suggestions": [f["question"] for f in self.faqs[:3]]
            }

        # Vectorize query
        query_vec = self.vectorizer.transform([processed_query])

        # Compute cosine similarity between query and all stored FAQs
        similarities = cosine_similarity(query_vec, self.tfidf_matrix).flatten()

        best_idx = int(np.argmax(similarities))
        max_score = float(similarities[best_idx])
        confidence_percent = round(max_score * 100, 1)

        # Get top 3 indices for suggestions
        sorted_indices = np.argsort(similarities)[::-1]

        # Top 3 alternative question suggestions (excluding best match if matched)
        suggestions = []
        for idx in sorted_indices:
            if len(suggestions) >= 3:
                break
            q_text = self.faqs[idx]["question"]
            if idx != best_idx or max_score < threshold:
                if q_text not in suggestions:
                    suggestions.append(q_text)

        matched = max_score >= threshold
        best_faq = self.faqs[best_idx] if matched else None

        if matched:
            answer = best_faq["answer"]
            category = best_faq.get("category", "General")
        else:
            answer = "I'm sorry, I couldn't find an exact match for your question. Here are some related questions that might help:"
            category = None

        return {
            "matched": matched,
            "confidence": confidence_percent,
            "score": round(max_score, 4),
            "answer": answer,
            "category": category,
            "faq": best_faq,
            "suggestions": suggestions,
            "processed_query": processed_query
        }

    def add_faq(self, question: str, answer: str, category: str = "General", tags: List[str] = None) -> Dict[str, Any]:
        """
        Dynamically adds a new FAQ to dataset, re-trains TF-IDF model instantly.
        """
        if tags is None:
            tags = [w.lower() for w in question.split() if len(w) > 3]

        new_id = max([f.get("id", 0) for f in self.faqs], default=0) + 1
        new_faq = {
            "id": new_id,
            "category": category.strip() or "General",
            "question": question.strip(),
            "answer": answer.strip(),
            "tags": tags
        }

        self.faqs.append(new_faq)
        self.save_data()
        self.train_model()

        return new_faq

    def get_all_faqs(self) -> List[Dict[str, Any]]:
        return self.faqs

    def get_categories(self) -> List[str]:
        categories = sorted(list(set(f.get("category", "General") for f in self.faqs)))
        return categories

    def get_stats(self) -> Dict[str, Any]:
        return {
            "total_faqs": len(self.faqs),
            "categories_count": len(self.get_categories()),
            "vocab_size": len(self.vectorizer.vocabulary_) if self.vectorizer else 0,
            "algorithm": "TF-IDF + Cosine Similarity",
            "nlp_library": "NLTK (Tokenization, Stopwords, Lemmatization)"
        }
