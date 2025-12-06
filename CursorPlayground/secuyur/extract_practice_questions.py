#!/usr/bin/env python3
"""
Extract Chapter 1 Practice Questions and Answers specifically
"""

import json
import re
from pathlib import Path
from bs4 import BeautifulSoup

def extract_chapter1_questions():
    """Extract practice questions and answers for Chapter 1"""

    # Read file 2 which contains the practice questions
    file_path = Path("C:/Users/Owner/Documents/Developer Projects/CursorPlayground/secuyur/epub_extracted/index_split_002.html")

    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    soup = BeautifulSoup(content, 'html.parser')

    # Find practice questions section
    questions_start = soup.find('b', string='Chapter 1 Practice Questions')
    if not questions_start:
        print("Could not find Chapter 1 Practice Questions section")
        return []

    # Find practice answers section
    answers_start = soup.find('b', string='Chapter 1 Practice Question Answers')
    if not answers_start:
        print("Could not find Chapter 1 Practice Question Answers section")
        return []

    # Extract questions
    questions = []
    current = questions_start.find_next_sibling('p', class_='calibre1')

    while current and current != answers_start.parent:
        text = current.get_text(strip=True)

        # Check for question pattern
        if re.match(r'^\d+\.\s+\w', text):
            question_match = re.match(r'^(\d+)\.\s+(.+)', text)
            if question_match:
                question_id = question_match.group(1)

                # Handle multi-line questions
                question_text = question_match.group(2)
                next_para = current.find_next_sibling('p', class_='calibre1')

                # Continue reading until we hit options or next question
                while (next_para and
                       not re.match(r'^[A-F]\.\s+', next_para.get_text(strip=True)) and
                       not re.match(r'^\d+\.\s+\w', next_para.get_text(strip=True)) and
                       next_para.get_text(strip=True)):
                    question_text += " " + next_para.get_text(strip=True)
                    next_para = next_para.find_next_sibling('p', class_='calibre1')

                # Extract options
                options = {}
                current = next_para

                while current:
                    option_text = current.get_text(strip=True)

                    if not option_text:  # Empty paragraph
                        current = current.find_next_sibling('p', class_='calibre1')
                        continue

                    # Check if this is an option
                    option_match = re.match(r'^([A-F])\.\s+(.+)', option_text)
                    if option_match:
                        letter = option_match.group(1)
                        option_content = option_match.group(2)
                        options[letter] = option_content
                        current = current.find_next_sibling('p', class_='calibre1')
                    else:
                        # Not an option, so we're done with this question
                        break

                questions.append({
                    "id": question_id,
                    "question": question_text.strip(),
                    "options": options,
                    "correct_answer": "",
                    "explanation": ""
                })
        else:
            current = current.find_next_sibling('p', class_='calibre1')

    # Extract answers
    current = answers_start.find_next_sibling('p', class_='calibre1')

    while current:
        text = current.get_text(strip=True)

        if not text:
            current = current.find_next_sibling('p', class_='calibre1')
            continue

        # Check for answer pattern
        answer_match = re.match(r'^(\d+)\.\s*([A-F])\s+is correct\.?\s*(.+)', text)
        if answer_match:
            question_num = answer_match.group(1)
            correct_letter = answer_match.group(2)
            explanation = answer_match.group(3)

            # Continue reading explanation if it spans multiple paragraphs
            next_para = current.find_next_sibling('p', class_='calibre1')
            while (next_para and
                   next_para.get_text(strip=True) and
                   not re.match(r'^\d+\.\s*[A-F]\s+is correct', next_para.get_text(strip=True))):
                explanation += " " + next_para.get_text(strip=True)
                next_para = next_para.find_next_sibling('p', class_='calibre1')

            # Find corresponding question
            for question in questions:
                if question["id"] == question_num:
                    question["correct_answer"] = correct_letter
                    question["explanation"] = explanation.strip()
                    break

            # Move to the last paragraph we read
            current = next_para
        else:
            current = current.find_next_sibling('p', class_='calibre1')

    return questions

if __name__ == "__main__":
    print("Extracting Chapter 1 practice questions...")
    questions = extract_chapter1_questions()

    print(f"Found {len(questions)} practice questions")
    for i, q in enumerate(questions, 1):
        print(f"\nQuestion {i}:")
        print(f"  ID: {q['id']}")
        print(f"  Question: {q['question'][:100]}...")
        print(f"  Options: {list(q['options'].keys())}")
        print(f"  Correct: {q['correct_answer']}")
        print(f"  Explanation: {q['explanation'][:100]}...")

    # Save to file
    with open("C:/Users/Owner/Documents/Developer Projects/CursorPlayground/secuyur/chapter1_questions.json", 'w', encoding='utf-8') as f:
        json.dump(questions, f, indent=2, ensure_ascii=False)

    print(f"\nQuestions saved to chapter1_questions.json")