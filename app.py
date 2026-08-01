import os
from flask import Flask, render_template, request, jsonify
from nlp_engine import NLPEngine

app = Flask(__name__)

# Initialize NLP Engine instance
nlp_engine = NLPEngine(data_path=os.path.join(os.path.dirname(__file__), "faq_data.json"))

# Global counter for chat metrics
chat_metrics = {
    "total_queries": 0,
    "successful_matches": 0,
    "low_confidence_queries": 0,
    "confidence_scores": []
}


@app.route("/")
def index():
    """Renders the main Chatbot interface."""
    return render_template("index.html")


@app.route("/api/chat", methods=["POST"])
def chat():
    """
    Handles user chat query.
    Expected JSON: { "query": "string" }
    """
    data = request.get_json() or {}
    user_query = data.get("query", "").strip()

    if not user_query:
        return jsonify({
            "error": "Query cannot be empty"
        }), 400

    # Match user query using NLP Engine
    result = nlp_engine.find_best_match(user_query)

    # Track metrics
    chat_metrics["total_queries"] += 1
    confidence = result.get("confidence", 0.0)
    chat_metrics["confidence_scores"].append(confidence)

    if result.get("matched", False):
        chat_metrics["successful_matches"] += 1
    else:
        chat_metrics["low_confidence_queries"] += 1

    return jsonify(result)


@app.route("/api/faqs", methods=["GET"])
def get_faqs():
    """
    Returns list of all FAQs and available categories.
    """
    faqs = nlp_engine.get_all_faqs()
    categories = nlp_engine.get_categories()
    return jsonify({
        "faqs": faqs,
        "categories": categories,
        "total": len(faqs)
    })


@app.route("/api/faqs/add", methods=["POST"])
def add_faq():
    """
    Dynamically adds a new FAQ to the NLP dataset and re-trains the model.
    Expected JSON: { "question": "...", "answer": "...", "category": "...", "tags": [] }
    """
    data = request.get_json() or {}
    question = data.get("question", "").strip()
    answer = data.get("answer", "").strip()
    category = data.get("category", "General").strip()
    tags = data.get("tags", [])

    if not question or not answer:
        return jsonify({"error": "Question and Answer are required fields."}), 400

    new_faq = nlp_engine.add_faq(question=question, answer=answer, category=category, tags=tags)

    return jsonify({
        "message": "FAQ added successfully and NLP index updated!",
        "faq": new_faq,
        "total_faqs": len(nlp_engine.get_all_faqs())
    }), 201


@app.route("/api/stats", methods=["GET"])
def get_stats():
    """
    Returns real-time NLP engine and usage statistics.
    """
    engine_stats = nlp_engine.get_stats()
    avg_conf = (
        round(sum(chat_metrics["confidence_scores"]) / len(chat_metrics["confidence_scores"]), 1)
        if chat_metrics["confidence_scores"]
        else 0.0
    )

    stats = {
        **engine_stats,
        "total_queries": chat_metrics["total_queries"],
        "successful_matches": chat_metrics["successful_matches"],
        "low_confidence_queries": chat_metrics["low_confidence_queries"],
        "avg_confidence": avg_conf
    }
    return jsonify(stats)


if __name__ == "__main__":
    print("Starting FAQ Chatbot server on http://127.0.0.1:5000")
    app.run(host="127.0.0.1", port=5000, debug=False)
