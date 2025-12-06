#!/usr/bin/env python3
"""
CompTIA Security+ Chapter 1 EPUB Parser
Extracts and parses Chapter 1 content from the extracted EPUB files
"""

import json
import re
from pathlib import Path
from bs4 import BeautifulSoup

def extract_chapter1():
    """Extract and parse Chapter 1 content into structured JSON"""

    # File paths
    epub_dir = Path("C:/Users/Owner/Documents/Developer Projects/CursorPlayground/secuyur/epub_extracted")
    file1 = epub_dir / "index_split_001.html"
    file2 = epub_dir / "index_split_002.html"

    # Initialize result structure
    chapter_data = {
        "chapter_1": {
            "title": "Mastering Security Basics",
            "core_content": [],
            "remember_this": [],
            "key_terms": {},
            "commands": [],
            "practice_questions": [],
            "figures": [],
            "bullet_lists": []
        }
    }

    # Read and combine content from both files
    content = ""
    for file_path in [file1, file2]:
        if file_path.exists():
            with open(file_path, 'r', encoding='utf-8') as f:
                content += f.read()

    # Parse with BeautifulSoup
    soup = BeautifulSoup(content, 'html.parser')

    # Find Chapter 1 start marker
    chapter_start = soup.find('a', {'id': 'p147'})
    if not chapter_start:
        print("Could not find Chapter 1 start marker")
        return chapter_data

    # Find Chapter 1 end marker - include practice questions and answers
    chapter_end = soup.find('b', string=re.compile(r'Chapter 2.*'))
    if not chapter_end:
        # Try to find the next chapter marker
        chapter_end = soup.find('a', {'href': re.compile(r'index_split_003\.html')})

    # Extract content between markers
    current = chapter_start.parent
    chapter_content = []

    while current and (not chapter_end or current != chapter_end):
        if hasattr(current, 'name') and current.name == 'p' and 'calibre1' in current.get('class', []):
            chapter_content.append(current)
        current = current.find_next_sibling()

        # Safety check to avoid infinite loop
        if not current or len(chapter_content) > 1000:
            break

    print(f"Found {len(chapter_content)} paragraphs in Chapter 1")

    # Parse different content types
    position = 0
    current_section = ""

    for para in chapter_content:
        position += 1
        text = para.get_text(strip=True)

        if not text:
            continue

        # Check for section headers
        if para.find('b') and not text.startswith('•'):
            bold_text = para.find('b').get_text(strip=True)
            if len(bold_text) > 10 and not text.startswith('Remember this'):
                current_section = bold_text

        # Extract Remember This boxes
        if extract_remember_this(para, chapter_data):
            continue

        # Extract key terms (italicized bold terms)
        extract_key_terms(para, chapter_data)

        # Extract commands (bold command text)
        extract_commands(para, chapter_data)

        # Extract bullet points
        if extract_bullet_points(para, chapter_data):
            continue

        # Extract practice questions
        if extract_practice_questions(para, chapter_data):
            continue

        # Extract figures
        extract_figures(para, chapter_data)

        # Add to core content if not already categorized
        if text and not text.startswith('•') and 'Remember this' not in text:
            chapter_data["chapter_1"]["core_content"].append({
                "section": current_section,
                "content": text,
                "position": str(position)
            })

    return chapter_data

def extract_remember_this(para, chapter_data):
    """Extract Remember This boxes"""
    remember_pattern = para.find('i', class_='calibre4')
    if remember_pattern and remember_pattern.find('b', string=re.compile(r'Remember this', re.I)):
        # Find the content following the Remember This marker
        next_para = para.find_next_sibling('p', class_='calibre1')
        content = ""
        related_topic = ""

        # Look for the main topic in previous paragraphs
        prev_para = para.find_previous_sibling('p', class_='calibre1')
        if prev_para:
            prev_bold = prev_para.find('b')
            if prev_bold:
                related_topic = prev_bold.get_text(strip=True)

        # Collect content until next heading or Remember This
        current = next_para
        while current and current.name == 'p' and 'calibre1' in current.get('class', []):
            current_text = current.get_text(strip=True)
            if ('Remember this' in current_text or
                current.find('b', string=re.compile(r'^[A-Z].*')) or
                current_text.startswith('•')):
                break
            content += current_text + " "
            current = current.find_next_sibling('p', class_='calibre1')

        if content.strip():
            chapter_data["chapter_1"]["remember_this"].append({
                "content": content.strip(),
                "related_topic": related_topic
            })
        return True
    return False

def extract_key_terms(para, chapter_data):
    """Extract key terms with italic bold formatting"""
    italic_bolds = para.find_all('i', class_='calibre4')
    for item in italic_bolds:
        bold_term = item.find('b', class_='calibre3')
        if bold_term and 'Remember this' not in bold_term.get_text():
            term = bold_term.get_text(strip=True)
            if term and len(term) < 100:  # Reasonable term length
                # Get definition from surrounding text
                definition = para.get_text(strip=True)
                # Remove the term itself from definition
                definition = definition.replace(term, "").strip()

                chapter_data["chapter_1"]["key_terms"][term] = {
                    "definition": definition[:500] if definition else "",  # Limit length
                    "context": ""
                }

def extract_commands(para, chapter_data):
    """Extract commands marked with bold text"""
    bold_elements = para.find_all('b', class_='calibre3')
    for bold in bold_elements:
        text = bold.get_text(strip=True)
        # Look for command-like patterns
        if (any(cmd in text.lower() for cmd in ['ls', 'cat', 'grep', 'ping', 'netstat', 'ps', 'sudo']) or
            text.startswith('/') or text.endswith('.log') or text.endswith('.conf')):

            context = para.get_text(strip=True)
            chapter_data["chapter_1"]["commands"].append({
                "command": text,
                "purpose": context[:200] if context else "",
                "output": "",
                "example": context[:100] if context else ""
            })

def extract_bullet_points(para, chapter_data):
    """Extract bullet point lists"""
    if para.get_text(strip=True).startswith('•'):
        # Look for the topic in previous paragraphs
        topic = ""
        prev_para = para.find_previous_sibling('p', class_='calibre1')
        if prev_para:
            prev_bold = prev_para.find('b')
            if prev_bold:
                topic = prev_bold.get_text(strip=True)

        # Collect all bullet items for this topic
        items = []
        current = para
        while current and current.get_text(strip=True).startswith('•'):
            item_text = current.get_text(strip=True)[1:].strip()  # Remove bullet
            if item_text:
                items.append(item_text)
            current = current.find_next_sibling('p', class_='calibre1')

        if items:
            # Check if we already have this topic
            existing_list = None
            for bullet_list in chapter_data["chapter_1"]["bullet_lists"]:
                if bullet_list["topic"] == topic:
                    existing_list = bullet_list
                    break

            if existing_list:
                existing_list["items"].extend(items)
            else:
                chapter_data["chapter_1"]["bullet_lists"].append({
                    "topic": topic,
                    "items": items
                })
        return True
    return False

def extract_practice_questions(para, chapter_data):
    """Extract practice questions and answers"""
    text = para.get_text(strip=True)

    # Check for question pattern (numbered questions)
    if re.match(r'^\d+\.\s+\w', text):
        question_match = re.match(r'^(\d+)\.\s+(.+)', text)
        if question_match:
            question_id = question_match.group(1)
            question_text = question_match.group(2)

            # Look for answer options in following paragraphs
            options = {}
            current = para.find_next_sibling('p', class_='calibre1')
            option_pattern = re.compile(r'^([A-F])\.\s+(.+)')

            while current and current.get_text(strip=True):
                option_text = current.get_text(strip=True)

                # If we hit another numbered question, stop
                if re.match(r'^\d+\.\s+\w', option_text):
                    break

                option_match = option_pattern.match(option_text)
                if option_match:
                    letter = option_match.group(1)
                    option_content = option_match.group(2)
                    options[letter] = option_content
                    current = current.find_next_sibling('p', class_='calibre1')
                else:
                    # If it's not an option and not empty, we're done with this question
                    if option_text:
                        break
                    current = current.find_next_sibling('p', class_='calibre1')

            if options:
                chapter_data["chapter_1"]["practice_questions"].append({
                    "id": question_id,
                    "question": question_text,
                    "options": options,
                    "correct_answer": "",  # Will be filled when parsing answers
                    "explanation": ""
                })
        return True

    # Check for answer pattern (after "Practice Question Answers" section)
    answer_match = re.match(r'^(\d+)\.\s*([A-F])\s+is correct\.?\s*(.+)', text)
    if answer_match:
        question_num = answer_match.group(1)
        correct_letter = answer_match.group(2)
        explanation = answer_match.group(3)

        # Find the corresponding question by ID
        for question in chapter_data["chapter_1"]["practice_questions"]:
            if question["id"] == question_num:
                question["correct_answer"] = correct_letter
                question["explanation"] = explanation
                break
        return True

    return False

def extract_figures(para, chapter_data):
    """Extract figure references"""
    imgs = para.find_all('img')
    for img in imgs:
        src = img.get('src', '')
        if src:
            # Look for caption in surrounding text
            caption = ""
            parent = img.parent
            if parent:
                caption = parent.get_text(strip=True)

            chapter_data["chapter_1"]["figures"].append({
                "id": src,
                "caption": caption,
                "file": src
            })

def generate_statistics(chapter_data):
    """Generate extraction statistics"""
    stats = {
        "core_content_sections": len(chapter_data["chapter_1"]["core_content"]),
        "remember_this_boxes": len(chapter_data["chapter_1"]["remember_this"]),
        "key_terms": len(chapter_data["chapter_1"]["key_terms"]),
        "commands": len(chapter_data["chapter_1"]["commands"]),
        "practice_questions": len(chapter_data["chapter_1"]["practice_questions"]),
        "figures": len(chapter_data["chapter_1"]["figures"]),
        "bullet_lists": len(chapter_data["chapter_1"]["bullet_lists"])
    }
    return stats

if __name__ == "__main__":
    print("Starting Chapter 1 extraction...")

    try:
        # Extract chapter data
        chapter_data = extract_chapter1()

        # Generate statistics
        stats = generate_statistics(chapter_data)

        # Save to JSON file
        output_file = "C:/Users/Owner/Documents/Developer Projects/CursorPlayground/secuyur/chapter1_parsed.json"
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(chapter_data, f, indent=2, ensure_ascii=False)

        print(f"Chapter 1 extraction completed!")
        print(f"Results saved to: {output_file}")
        print("\nExtraction Statistics:")
        for key, value in stats.items():
            print(f"  {key.replace('_', ' ').title()}: {value}")

    except Exception as e:
        print(f"Error during extraction: {e}")
        import traceback
        traceback.print_exc()