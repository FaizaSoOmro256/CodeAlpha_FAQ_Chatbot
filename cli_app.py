#!/usr/bin/env python3
"""
Interactive CLI for FAQ Chatbot (No Icons).
Allows users to test NLTK tokenization, TF-IDF vectorization, and Cosine Similarity matching directly from terminal.
"""

import os
import sys
from nlp_engine import NLPEngine

def main():
    print("=" * 60)
    print("FAQ CHATBOT - CLI INTERACTIVE TERMINAL")
    print("NLP Engine: NLTK Lemmatizer + TF-IDF Vectorizer + Cosine Similarity")
    print("=" * 60)

    data_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "faq_data.json")
    engine = NLPEngine(data_path=data_path)
    stats = engine.get_stats()
    print(f"Loaded {stats['total_faqs']} FAQs across {stats['categories_count']} categories.")
    print(f"Vocabulary Size: {stats['vocab_size']} unique n-grams.")
    print("Type your question below (or type 'exit', 'stats', 'list' or 'add').\n")

    while True:
        try:
            user_input = input("\nYou: ").strip()
            if not user_input:
                continue

            cmd = user_input.lower()
            if cmd in ["exit", "quit", "q"]:
                print("Goodbye!")
                break

            if cmd == "stats":
                curr_stats = engine.get_stats()
                print("\nModel Statistics:")
                for k, v in curr_stats.items():
                    print(f"  • {k}: {v}")
                continue

            if cmd == "list":
                faqs = engine.get_all_faqs()
                print(f"\nStored FAQs ({len(faqs)}):")
                for f in faqs:
                    print(f"  [{f['id']}] [{f.get('category', 'General')}] {f['question']}")
                continue

            if cmd == "add":
                q = input("Enter new question: ").strip()
                a = input("Enter answer: ").strip()
                cat = input("Enter category [General]: ").strip() or "General"
                if q and a:
                    new_f = engine.add_faq(q, a, cat)
                    print(f"Added FAQ ID #{new_f['id']} and re-trained model!")
                else:
                    print("Question and Answer cannot be empty.")
                continue

            # Query matching
            result = engine.find_best_match(user_query=user_input)
            
            print("-" * 60)
            if result["matched"]:
                print(f"Bot: {result['answer']}")
                print(f"Match Confidence: {result['confidence']}% (Score: {result['score']})")
                print(f"Category: {result['category']}")
            else:
                print(f"Bot: {result['answer']}")
                print(f"Low Match Confidence: {result['confidence']}%")
                if result.get("suggestions"):
                    print("Did you mean one of these?")
                    for i, sug in enumerate(result["suggestions"], 1):
                        print(f"   {i}. {sug}")
            print("-" * 60)

        except KeyboardInterrupt:
            print("\nExiting CLI.")
            break
        except Exception as e:
            print(f"Error processing request: {e}")

if __name__ == "__main__":
    main()
